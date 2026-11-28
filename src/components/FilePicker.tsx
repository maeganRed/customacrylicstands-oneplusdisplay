import { useEffect, useId, useRef, useState } from "react";
import { Paperclip } from "lucide-react";
import type Uppy from "@uppy/core";
/* Asset URLs, not CSS imports: a plain CSS import would be hoisted into the
   site-wide stylesheet that Astro links on every page (the quote dialog lives
   in the header), even though this picker only needs it once it mounts. */
import coreCssUrl from "@uppy/core/css/style.css?url";
import dashboardCssUrl from "@uppy/dashboard/css/style.css?url";
import webcamCssUrl from "@uppy/webcam/css/style.css?url";

interface FilePickerProps {
  /** Row label, e.g. "Upload drawings / reference images" */
  label: string;
  /** Shorter label for narrow screens, where the full one would wrap */
  labelShort: string;
  /** Muted suffix in the row, e.g. "Optional" */
  note: string;
  /** Size limit shown above the open dashboard */
  sizeNote: string;
  /** Explanation shown under the open dashboard */
  hint: string;
  /** Called with the current file names whenever the selection changes */
  onChange: (names: string[]) => void;
  /** Bump this to clear the dashboard, e.g. after a successful submit */
  resetToken?: number;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ALLOWED_TYPES = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".ai",
  ".psd",
  ".dwg",
  ".dxf",
  ".step",
  ".stp",
];

/** Load a stylesheet on first use; later picker mounts share the same link. */
function loadStylesheet(href: string): Promise<void> {
  if (document.head.querySelector(`link[data-uppy-styles="${href}"]`)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.uppyStyles = href;
    link.addEventListener("load", () => resolve(), { once: true });
    link.addEventListener("error", () => resolve(), { once: true });
    document.head.append(link);
  });
}

/**
 * Collapsed file picker for the inquiry form: one row until the visitor asks
 * for it, then Uppy's inline dashboard with two sources, the device and the
 * camera. There is no uploader behind it — the picked files never leave the
 * browser; the form only takes their names for the email draft.
 *
 * The dashboard mounts on the first open and is hidden, not destroyed, when
 * collapsed, so a visitor can add files, close the row and still submit them.
 * Uppy reads `document` as soon as it loads, so the plugins and their styles
 * are fetched dynamically, client-side only (same approach as ProductGallery
 * with GLightbox).
 */
export default function FilePicker({
  label,
  labelShort,
  note,
  sizeNote,
  hint,
  onChange,
  resetToken = 0,
}: FilePickerProps) {
  const [expanded, setExpanded] = useState(false);
  /** Set on first open; the dashboard stays alive so its files survive a collapse */
  const [opened, setOpened] = useState(false);
  const [names, setNames] = useState<string[]>([]);
  const panelId = useId();
  const targetRef = useRef<HTMLDivElement>(null);
  const uppyRef = useRef<Uppy | null>(null);
  /** Latest callback, so the one-time Uppy setup never re-runs on re-render */
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!opened) return;
    const target = targetRef.current;
    if (!target) return;
    let cancelled = false;

    void (async () => {
      const styles = [coreCssUrl, dashboardCssUrl, webcamCssUrl].map(
        loadStylesheet,
      );
      const [
        { default: UppyCore },
        { default: Dashboard },
        { default: Webcam },
      ] = await Promise.all([
        import("@uppy/core"),
        import("@uppy/dashboard"),
        import("@uppy/webcam"),
      ]);
      await Promise.all(styles);
      if (cancelled) return;

      const uppy = new UppyCore({
        autoProceed: false,
        restrictions: {
          maxFileSize: MAX_FILE_SIZE,
          allowedFileTypes: ALLOWED_TYPES,
        },
      });

      uppy.use(Dashboard, {
        inline: true,
        target,
        width: "100%",
        height: 260,
        hideUploadButton: true,
        proudlyDisplayPoweredByUppy: false,
        showLinkToFileUploadResult: false,
        note: "",
      });

      /* Photo capture only: video modes carry a much heavier UI and are not
         needed for drawings or product references. */
      uppy.use(Webcam, { target: Dashboard, modes: ["picture"] });

      const emit = () => {
        const next = uppy.getFiles().map((file) => file.name);
        setNames(next);
        onChangeRef.current(next);
      };
      uppy.on("file-added", emit);
      uppy.on("file-removed", emit);

      uppyRef.current = uppy;
      emit();
    })();

    return () => {
      cancelled = true;
      uppyRef.current?.destroy();
      uppyRef.current = null;
    };
  }, [opened]);

  useEffect(() => {
    if (resetToken === 0) return;
    uppyRef.current?.clear();
    /* clear() empties the dashboard without emitting file-removed, so drop the
       row's "N files" label here too */
    setNames([]);
    onChangeRef.current([]);
  }, [resetToken]);

  const toggle = () => {
    setOpened(true);
    setExpanded((open) => !open);
  };

  const count = names.length;
  const countLabel = `${count} ${count === 1 ? "file" : "files"}`;

  return (
    <div>
      <button
        type="button"
        className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xs border border-gray-300 bg-white px-3 py-1 text-left transition-colors hover:border-gray-400 focus-visible:border-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-100 sm:px-3.5"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Paperclip
            className="h-4 w-4 shrink-0 text-gray-400"
            aria-hidden="true"
          />
          <span className="text-[13px] leading-snug text-gray-700">
            <span className="sm:hidden">{labelShort}</span>
            <span className="hidden sm:inline">{label}</span>{" "}
            <span className="text-gray-400">({note})</span>
          </span>
        </span>
        <span className="shrink-0 text-[12px] font-semibold text-primary-600 sm:text-[13px]">
          {count > 0 ? countLabel : "Add files"}
        </span>
      </button>

      <div id={panelId} hidden={!expanded} className="mt-2">
        <p className="mb-1.5 text-[12px] leading-snug text-gray-500">
          {sizeNote}
        </p>
        <div
          ref={targetRef}
          className="file-picker"
          role="group"
          aria-label="Upload drawings or reference images"
        />
        <p className="mt-1.5 text-[13px] leading-relaxed text-gray-500">
          {hint}
        </p>
      </div>
    </div>
  );
}
