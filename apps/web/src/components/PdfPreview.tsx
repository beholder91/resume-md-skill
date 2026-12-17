import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { FileText } from "lucide-react";
import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
} from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import type { RenderMeta } from "../api/render";
import { ZoomControl } from "./ZoomControl";

GlobalWorkerOptions.workerSrc = pdfWorker;

type Props = {
  url?: string;
  meta?: RenderMeta;
  error?: string;
  isRendering: boolean;
  zoom: number;
  onZoomChange: (value: number) => void;
};

type Size = {
  width: number;
  height: number;
};

export function PdfPreview({
  url,
  meta,
  error,
  isRendering,
  zoom,
  onZoomChange,
}: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy>();
  const [pageCount, setPageCount] = useState(0);
  const [stageSize, setStageSize] = useState<Size>({ width: 0, height: 0 });
  const [isPainting, setIsPainting] = useState(false);
  const [previewError, setPreviewError] = useState<string>();

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateSize = () => {
      setStageSize({
        width: stage.clientWidth,
        height: stage.clientHeight,
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!url) {
      setPdfDocument(undefined);
      setPageCount(0);
      setPreviewError(undefined);
      return;
    }

    let cancelled = false;
    const loadingTask = getDocument({ url });
    setPreviewError(undefined);
    setIsPainting(true);

    void loadingTask.promise
      .then((document) => {
        if (cancelled) return;
        canvasRefs.current = [];
        setPdfDocument(document);
        setPageCount(document.numPages);
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewError("Couldn’t open the generated PDF preview.");
          setIsPainting(false);
        }
      });

    return () => {
      cancelled = true;
      void loadingTask.destroy();
    };
  }, [url]);

  useEffect(() => {
    if (
      !pdfDocument ||
      pageCount === 0 ||
      stageSize.width === 0 ||
      stageSize.height === 0
    ) {
      return;
    }

    let cancelled = false;
    const renderTasks: Array<{ cancel: () => void }> = [];

    const paintPages = async () => {
      setIsPainting(true);
      setPreviewError(undefined);

      const inset = 44;
      const availableWidth = Math.max(160, stageSize.width - inset);
      const availableHeight = Math.max(220, stageSize.height - inset);
      const outputScale = Math.min(window.devicePixelRatio || 1, 2);

      for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
        const page = await pdfDocument.getPage(pageNumber);
        if (cancelled) return;

        const canvas = canvasRefs.current[pageNumber - 1];
        if (!canvas) continue;

        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale =
          pageCount === 1
            ? Math.min(
                availableWidth / baseViewport.width,
                availableHeight / baseViewport.height,
              )
            : availableWidth / baseViewport.width;
        const displayScale = fitScale * (zoom / 100);
        const displayViewport = page.getViewport({ scale: displayScale });
        const renderViewport = page.getViewport({
          scale: displayScale * outputScale,
        });

        canvas.width = Math.ceil(renderViewport.width);
        canvas.height = Math.ceil(renderViewport.height);
        canvas.style.width = `${Math.floor(displayViewport.width)}px`;
        canvas.style.height = `${Math.floor(displayViewport.height)}px`;

        const renderTask = page.render({
          canvas,
          viewport: renderViewport,
          background: "#fffefb",
        });
        renderTasks.push(renderTask);
        await renderTask.promise;
      }

      if (!cancelled) setIsPainting(false);
    };

    void paintPages().catch(() => {
      if (!cancelled) {
        setPreviewError("Couldn’t draw the generated PDF preview.");
        setIsPainting(false);
      }
    });

    return () => {
      cancelled = true;
      renderTasks.forEach((task) => task.cancel());
    };
  }, [pageCount, pdfDocument, stageSize.height, stageSize.width, zoom]);

  const status = isRendering ? (
    <span className="status-working">Rendering…</span>
  ) : error ? (
    <span className="status-error" role="alert">
      {error}
    </span>
  ) : meta ? (
    <span>
      {meta.pages} {meta.pages === 1 ? "page" : "pages"} ·{" "}
      {meta.fontSize.toFixed(2)} pt · natural flow
    </span>
  ) : (
    <span>Ready when you are</span>
  );

  return (
    <section className="preview" aria-label="PDF preview">
      <div className="preview-heading">
        <div className="preview-status" aria-live="polite">
          <strong>Preview</strong>
          {status}
        </div>
        <ZoomControl label="PDF" value={zoom} onChange={onZoomChange} />
      </div>

      <div
        ref={stageRef}
        className={[
          "preview-stage",
          isRendering ? "is-rendering" : "",
          pageCount > 1 ? "has-multiple-pages" : "",
          zoom > 100 ? "is-zoomed" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-busy={isRendering || isPainting}
      >
        {url ? (
          <>
            <div className="pdf-pages">
              {Array.from({ length: pageCount }, (_, index) => (
                <canvas
                  key={index}
                  ref={(canvas) => {
                    canvasRefs.current[index] = canvas;
                  }}
                  className="pdf-page"
                  role="img"
                  aria-label={`PDF page ${index + 1} of ${pageCount}`}
                />
              ))}
            </div>
            {isPainting && (
              <div className="preview-loading" aria-live="polite">
                <span className="loading-dot" aria-hidden="true" />
                Preparing preview
              </div>
            )}
            {previewError && (
              <div className="preview-error" role="alert">
                {previewError}
              </div>
            )}
          </>
        ) : (
          <div className="preview-empty">
            <FileText size={25} strokeWidth={1.45} aria-hidden="true" />
            <strong>Your PDF will appear here</strong>
            <p>Render the document to check the final layout.</p>
          </div>
        )}
      </div>
    </section>
  );
}
