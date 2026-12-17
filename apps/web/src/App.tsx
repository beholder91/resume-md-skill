import { useCallback, useEffect, useState } from "react";

import { MarkdownEditor } from "./components/MarkdownEditor";
import { PdfPreview } from "./components/PdfPreview";
import { RenderToolbar } from "./components/RenderToolbar";
import { ZoomControl } from "./components/ZoomControl";
import { usePdfRender } from "./hooks/usePdfRender";
import { FORMAT_PROMPTS, type ResumeLanguage } from "./prompts";
import defaultResume from "../../../examples/zh-product-designer.md?raw";

const defaultFonts: Record<ResumeLanguage, string> = {
  "zh-CN": "pingfang",
  en: "latin-sans",
};

async function copyText(value: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

export default function App() {
  const [markdown, setMarkdown] = useState(defaultResume);
  const [language, setLanguage] = useState<ResumeLanguage>("zh-CN");
  const [fonts, setFonts] = useState(defaultFonts);
  const [promptCopied, setPromptCopied] = useState(false);
  const [editorZoom, setEditorZoom] = useState(100);
  const [pdfZoom, setPdfZoom] = useState(100);
  const { pdfUrl, meta, error, isRendering, render } = usePdfRender();
  const theme = "minimal";
  const font = fonts[language];

  const renderCurrent = useCallback(() => {
    void render({ markdown, theme, font, language });
  }, [font, language, markdown, render, theme]);

  const copyPrompt = useCallback(async () => {
    await copyText(FORMAT_PROMPTS[language]);
    setPromptCopied(true);
    window.setTimeout(() => setPromptCopied(false), 1600);
  }, [language]);

  useEffect(() => {
    renderCurrent();
    // 仅首次加载自动排版，后续由用户触发。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        renderCurrent();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [renderCurrent]);

  const importMarkdown = async (file: File) => {
    if (file.size > 100_000) {
      window.alert("Markdown files must be smaller than 100 KB.");
      return;
    }
    setMarkdown(await file.text());
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <strong>ResumeMD</strong>
        </div>
        <RenderToolbar
          language={language}
          font={font}
          pdfUrl={pdfUrl}
          isRendering={isRendering}
          promptCopied={promptCopied}
          onLanguageChange={setLanguage}
          onFontChange={(value) =>
            setFonts((current) => ({ ...current, [language]: value }))
          }
          onCopyPrompt={() => void copyPrompt()}
          onRender={renderCurrent}
          onUpload={(file) => void importMarkdown(file)}
        />
      </header>

      <main className="workspace">
        <section className="editor-pane" aria-label="Markdown editor">
          <div className="pane-heading">
            <div className="pane-title">
              <span>resume.md</span>
              <small>{markdown.length.toLocaleString()} chars</small>
            </div>
            <ZoomControl
              label="Editor"
              value={editorZoom}
              onChange={setEditorZoom}
            />
          </div>
          <MarkdownEditor
            value={markdown}
            zoom={editorZoom}
            onChange={setMarkdown}
          />
        </section>

        <PdfPreview
          url={pdfUrl}
          meta={meta}
          error={error}
          isRendering={isRendering}
          zoom={pdfZoom}
          onZoomChange={setPdfZoom}
        />
      </main>
    </div>
  );
}
