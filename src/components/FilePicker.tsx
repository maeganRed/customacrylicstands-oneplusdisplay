import { useEffect, useRef } from "react";
import type Uppy from "@uppy/core";
/* Asset URLs, not CSS imports: a plain CSS import would be hoisted into the
   site-wide stylesheet that Astro links on every page (the quote dialog lives
   in the header), even though this picker only needs it once it mounts. */
import coreCssUrl from "@uppy/core/css/style.css?url";
import dashboardCssUrl from "@uppy/dashboard/css/style.css?url";
import webcamCssUrl from "@uppy/webcam/css/style.css?url";

interface FilePickerProps {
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
 * File picker for the inquiry form: Uppy's inline dashboard with two sources,
 * the visitor's device and the camera. There is no uploader behind it — the
 * picked files never leave the browser; the form only takes their names for
 * the email draft.
 *
 * Uppy reads `document` as soon as it loads, so the plugins and their styles
 * are fetched dynamically, client-side only (same approach as ProductGallery
 * with GLightbox).
 */
export default function FilePicker({ onChange, resetToken = 0 }: FilePickerProps) {
  const targetRef = useRef<HTMLDivElement>(null);
  const uppyRef = useRef<Uppy | null>(null);
  /** Latest callback, so the one-time Uppy setup never re-runs on re-render */
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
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
        onChangeRef.current(uppy.getFiles().map((file) => file.name));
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
  }, []);

  useEffect(() => {
    if (resetToken === 0) return;
    uppyRef.current?.clear();
  }, [resetToken]);

  return (
    <div
      ref={targetRef}
      className="file-picker"
      role="group"
      aria-label="Upload drawings or reference images"
    />
  );
}
