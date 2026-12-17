import { useCallback, useEffect, useRef, useState } from "react";

import {
  renderResume,
  type RenderInput,
  type RenderMeta,
} from "../api/render";

export function usePdfRender() {
  const [pdfUrl, setPdfUrl] = useState<string>();
  const [meta, setMeta] = useState<RenderMeta>();
  const [error, setError] = useState<string>();
  const [isRendering, setIsRendering] = useState(false);
  const activeUrl = useRef<string | undefined>(undefined);
  const activeRequest = useRef<AbortController | undefined>(undefined);

  const render = useCallback(async (input: RenderInput) => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setIsRendering(true);
    setError(undefined);

    try {
      const output = await renderResume(input, controller.signal);
      const nextUrl = URL.createObjectURL(output.blob);
      if (activeUrl.current) URL.revokeObjectURL(activeUrl.current);
      activeUrl.current = nextUrl;
      setPdfUrl(nextUrl);
      setMeta(output.meta);
    } catch (renderError) {
      if (renderError instanceof DOMException && renderError.name === "AbortError") {
        return;
      }
      setError(
        renderError instanceof Error
          ? renderError.message
          : "Couldn’t generate the PDF.",
      );
    } finally {
      if (activeRequest.current === controller) {
        setIsRendering(false);
      }
    }
  }, []);

  useEffect(
    () => () => {
      activeRequest.current?.abort();
      if (activeUrl.current) URL.revokeObjectURL(activeUrl.current);
    },
    [],
  );

  return { pdfUrl, meta, error, isRendering, render };
}
