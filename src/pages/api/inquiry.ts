import type { APIRoute } from "astro";
import nodemailer from "nodemailer";
import { allowedAttachmentTypes, fileTypeError } from "../../data/inquiry";

export const prerender = false;

const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 3;

/* Only these fixed strings are ever returned to the visitor. SMTP errors are
   logged on the server so no host, port, account or transport detail leaks. */
const FALLBACK_ERROR =
  "Sending failed. Please try again later or email inquiry@oneplusdisplay.com directly.";
const NOT_CONFIGURED_ERROR =
  "Mail service is not configured yet. Please email inquiry@oneplusdisplay.com directly.";

const json = (body: unknown, status: number): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

/** Runtime env first (deployment), then Astro/Vite env from the local .env. */
const env = (key: string): string => {
  const runtime =
    typeof process !== "undefined" ? process.env[key] : undefined;
  const bundled = import.meta.env[key] as string | undefined;
  return (runtime ?? bundled ?? "").trim();
};

const WP_API_BASE = env("WP_API_BASE") || "http://localhost:8080/wp-json";
const SETTINGS_TTL_MS = 60_000;

interface InquirySettings {
  to: string;
  from_name: string;
}

interface ArchiveAttachment {
  filename: string;
  type: string;
  content: string;
}

interface ArchivePayload {
  name: string;
  email: string;
  company: string;
  whatsapp: string;
  message: string;
  source: string;
  pageUrl: string;
  mailStatus: "sent" | "failed";
  attachments: ArchiveAttachment[];
  ip: string;
}

/**
 * Store a copy of the inquiry in the private WP CPT. Best-effort only: mail is
 * already handled, so every failure path here logs and returns to the visitor.
 */
const archiveInquiry = async (payload: ArchivePayload): Promise<void> => {
  const key = env("WP_INQUIRY_KEY");
  if (!key) {
    console.warn("[inquiry] WP_INQUIRY_KEY not configured; skipping WP archive.");
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);
  try {
    const response = await fetch(`${WP_API_BASE}/opd/v1/inquiry`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        "X-OPD-Key": key,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.warn(`[inquiry] WP archive failed: HTTP ${response.status}`);
      return;
    }
    const result = (await response.json()) as { ok?: boolean; id?: number };
    if (!result.ok) {
      console.warn("[inquiry] WP archive returned ok=false.");
      return;
    }
    console.info(`[inquiry] archived to WP post #${result.id}`);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(
      `[inquiry] WP archive unavailable at ${WP_API_BASE} (${detail}); mail already handled.`,
    );
  } finally {
    clearTimeout(timeout);
  }
};

let settingsCache: { value: InquirySettings; expires: number } | null = null;

/**
 * WP admin settings, cached in memory for 60s. Any failure returns null so
 * the caller falls back to .env — a WordPress outage must never break mail.
 */
const inquirySettings = async (): Promise<InquirySettings | null> => {
  const now = Date.now();
  if (settingsCache && settingsCache.expires > now) return settingsCache.value;
  try {
    const response = await fetch(`${WP_API_BASE}/opd/v1/inquiry-settings`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as Record<string, unknown>;
    const value: InquirySettings = {
      to: typeof data.to === "string" ? data.to : "",
      from_name: typeof data.from_name === "string" ? data.from_name : "",
    };
    settingsCache = { value, expires: now + SETTINGS_TTL_MS };
    return value;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(
      `[inquiry] WP inquiry settings at ${WP_API_BASE} unavailable (${detail}); using .env fallback.`,
    );
    return null;
  }
};

/** Clean, validate and de-duplicate a comma-separated recipient setting. */
const recipients = (raw: string): string[] => {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const part of raw.split(",")) {
    const address = part.trim();
    if (!address) continue;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      console.warn(`[inquiry] ignoring invalid recipient: ${address}`);
      continue;
    }
    const key = address.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(address);
  }
  return list;
};

/** User input inside HTML: escape every markup-significant character. */
const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Mail headers must be single-line — strip CR/LF before using untrusted text. */
const oneLine = (value: string): string => value.replace(/[\r\n]+/g, " ").trim();

const requestsByIp = new Map<string, number[]>();

const rateAllowed = (ip: string): boolean => {
  const now = Date.now();
  const recent = (requestsByIp.get(ip) ?? []).filter(
    (time) => now - time < RATE_WINDOW_MS,
  );
  if (recent.length >= RATE_MAX) {
    requestsByIp.set(ip, recent);
    return false;
  }
  recent.push(now);
  requestsByIp.set(ip, recent);

  /* Keep the map bounded; expired entries are dropped opportunistically. */
  if (requestsByIp.size > 1000) {
    for (const [key, times] of requestsByIp) {
      if (!times.some((time) => now - time < RATE_WINDOW_MS)) {
        requestsByIp.delete(key);
      }
    }
  }
  return true;
};

interface Payload {
  fields: Record<string, string>;
  attachment?: File;
  attachments?: ArchiveAttachment[];
}

/** Accept both JSON (API clients) and multipart/form-data (the site forms). */
const parsePayload = async (request: Request): Promise<Payload> => {
  const contentType = request.headers.get("content-type") ?? "";
  if (
    contentType.includes("multipart/form-data") ||
    contentType.includes("application/x-www-form-urlencoded")
  ) {
    const data = await request.formData();
    const fields: Record<string, string> = {};
    for (const [key, value] of data.entries()) {
      if (typeof value === "string") fields[key] = value;
    }
    const candidate =
      data.get("files") ?? data.get("attachment") ?? data.get("file");
    return {
      fields,
      attachment: candidate instanceof File ? candidate : undefined,
    };
  }

  const body = (await request.json()) as Record<string, unknown>;
  const fields: Record<string, string> = {};
  for (const [key, value] of Object.entries(body)) {
    if (typeof value === "string") fields[key] = value;
  }
  const attachments: ArchiveAttachment[] = [];
  if (Array.isArray(body.attachments)) {
    for (const item of body.attachments) {
      if (!item || typeof item !== "object") continue;
      const part = item as Record<string, unknown>;
      if (typeof part.filename !== "string" || typeof part.content !== "string") {
        continue;
      }
      attachments.push({
        filename: part.filename,
        type: typeof part.type === "string" ? part.type : "application/octet-stream",
        content: part.content,
      });
    }
  }
  return { fields, attachments };
};

/** Last extension and declared MIME must both be on the whitelist. */
const attachmentTypeAllowed = (filename: string, mime: string): boolean => {
  const name = filename.toLowerCase();
  const dot = name.lastIndexOf(".");
  const extension = dot < 0 ? "" : name.slice(dot);
  const allowed = allowedAttachmentTypes[extension];
  if (!allowed) return false;
  const normalized = mime.toLowerCase().split(";")[0].trim();
  return allowed.includes(normalized);
};

const value = (fields: Record<string, string>, ...keys: string[]): string => {
  for (const key of keys) {
    const found = fields[key]?.trim();
    if (found) return found;
  }
  return "";
};

/**
 * POST /api/inquiry
 * Body: name*, email*, message* (or `requirements`), company, phone /
 * whatsapp, quantity, country, product, source, pageUrl and one optional file.
 */
export const POST: APIRoute = async ({ request, clientAddress }) => {
  let payload: Payload;
  try {
    payload = await parsePayload(request);
  } catch {
    return json({ ok: false, error: "Invalid form data." }, 400);
  }
  const { fields, attachment, attachments } = payload;

  const ip =
    clientAddress ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  /* Honeypot: a real visitor never fills this off-screen field. Answer like a
     success so the bot learns nothing, but leave a trace in the server log. */
  if (value(fields, "website")) {
    console.info(`[inquiry] honeypot hit from ${ip}`);
    return json({ ok: true }, 200);
  }

  if (!rateAllowed(ip)) {
    console.warn(`[inquiry] rate limited ${ip}`);
    return json(
      {
        ok: false,
        error: "Too many requests. Please wait a minute or email us directly.",
      },
      429,
    );
  }

  const name = value(fields, "name");
  const email = value(fields, "email");
  const message = value(fields, "message", "requirements");

  if (!name || !email || !message) {
    return json(
      { ok: false, error: "Name, email and message are required." },
      400,
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "Please enter a valid email address." }, 400);
  }
  if (attachment && attachment.size > MAX_ATTACHMENT_BYTES) {
    return json({ ok: false, error: "Attachment exceeds the 20MB limit." }, 400);
  }
  const jsonAttachmentBytes = (attachments ?? []).reduce(
    (total, item) => total + Math.floor((item.content.length * 3) / 4),
    0,
  );
  if (jsonAttachmentBytes > MAX_ATTACHMENT_BYTES) {
    return json({ ok: false, error: "Attachment exceeds the 20MB limit." }, 400);
  }
  /* Type check runs before any mail or archive write. A double extension such
     as a.jpg.php is judged by its last extension only, so it is rejected. */
  if (
    attachment &&
    attachment.size > 0 &&
    !attachmentTypeAllowed(attachment.name, attachment.type)
  ) {
    return json({ ok: false, error: fileTypeError }, 400);
  }
  for (const item of attachments ?? []) {
    if (!attachmentTypeAllowed(item.filename, item.type)) {
      return json({ ok: false, error: fileTypeError }, 400);
    }
  }

  const config = {
    host: env("SMTP_HOST"),
    port: Number(env("SMTP_PORT")),
    secure: env("SMTP_SECURE") === "true",
    user: env("SMTP_USER"),
    pass: env("SMTP_PASS"),
    /* Sender address and SMTP credentials always come from .env; only the
       recipient and the display name can be overridden in WP admin. */
    from: env("MAIL_FROM"),
  };
  const missing = Object.entries(config)
    .filter(([key, entry]) => key !== "secure" && !entry)
    .map(([key]) => key);
  if (missing.length > 0) {
    console.warn(`[inquiry] SMTP not configured, missing: ${missing.join(", ")}`);
    return json({ ok: false, error: NOT_CONFIGURED_ERROR }, 503);
  }

  const settings = await inquirySettings();
  const wpTo = recipients(settings?.to ?? "");
  const toList = wpTo.length > 0 ? wpTo : recipients(env("MAIL_TO"));
  if (toList.length === 0) {
    console.warn(
      "[inquiry] no recipient: WP settings empty and .env MAIL_TO missing or invalid.",
    );
    return json({ ok: false, error: NOT_CONFIGURED_ERROR }, 503);
  }
  const fromName =
    oneLine(settings?.from_name ?? "") ||
    oneLine(env("MAIL_FROM_NAME")) ||
    config.from;

  const source = value(
    fields,
    "source",
  ) || (value(fields, "product")
    ? `Product page: ${value(fields, "product")}`
    : "Website inquiry");
  const product = value(fields, "product");
  const phone = value(fields, "whatsapp", "phone");
  const company = value(fields, "company");
  const pageUrl = value(fields, "pageUrl");
  const allRows: Array<[string, string]> = [
    ["Name", name],
    ["Email", email],
    ["Company", company],
    ["Phone / WhatsApp", phone],
    ["Quantity", value(fields, "quantity")],
    ["Destination", value(fields, "country")],
    ["Product", product],
    ["Source", source],
    ["Page", pageUrl],
    ["Attachment", attachment?.name ?? ""],
    ["Submitted", new Date().toISOString()],
  ];
  const rows = allRows.filter(([, entry]) => Boolean(entry));

  const text = [
    ...rows.map(([label, entry]) => `${label}: ${entry}`),
    "",
    "Message:",
    message,
  ].join("\r\n");

  const html = `<table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
${rows
  .map(
    ([label, entry]) =>
      `<tr><th align="left" bgcolor="#f2f4f7">${escapeHtml(label)}</th><td>${escapeHtml(entry)}</td></tr>`,
  )
  .join("\n")}
<tr><th align="left" bgcolor="#f2f4f7">Message</th><td>${escapeHtml(message).replace(/\r?\n/g, "<br>")}</td></tr>
</table>`;

  const mailAttachments: Array<{ filename: string; content: Buffer }> = [];
  const archiveAttachments: ArchiveAttachment[] = attachments ?? [];
  if (attachment && attachment.size > 0) {
    const bytes = Buffer.from(await attachment.arrayBuffer());
    const filename = oneLine(attachment.name) || "attachment";
    mailAttachments.push({ filename, content: bytes });
    archiveAttachments.push({
      filename,
      type: attachment.type || "application/octet-stream",
      content: bytes.toString("base64"),
    });
  }

  const mail = {
    from: { name: fromName, address: config.from },
    to: toList,
    replyTo: email,
    subject: `New inquiry from ${oneLine(name)} — ${oneLine(source)}`,
    text,
    html,
    attachments: mailAttachments,
  };

  let mailStatus: "sent" | "failed" = "sent";
  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
    });
    await transporter.sendMail(mail);
  } catch (error) {
    /* Log the full error for the operator; never send it to the visitor. */
    console.error("[inquiry] SMTP send failed:", error);
    mailStatus = "failed";
  }

  /* Mail has already been attempted. A WP outage must never change the
     visitor's answer, so archiveInquiry() only logs on failure. */
  await archiveInquiry({
    name,
    email,
    company,
    whatsapp: phone,
    message,
    source,
    pageUrl,
    mailStatus,
    attachments: archiveAttachments,
    ip,
  });

  if ("failed" === mailStatus) {
    return json({ ok: false, error: FALLBACK_ERROR }, 500);
  }
  return json({ ok: true }, 200);
};
