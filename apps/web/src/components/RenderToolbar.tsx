import {
  Check,
  ClipboardCopy,
  Download,
  FileOutput,
  Type,
  Upload,
} from "lucide-react";

type Props = {
  language: "zh-CN" | "en";
  font: string;
  pdfUrl?: string;
  isRendering: boolean;
  promptCopied: boolean;
  onLanguageChange: (value: "zh-CN" | "en") => void;
  onFontChange: (value: string) => void;
  onCopyPrompt: () => void;
  onRender: () => void;
  onUpload: (file: File) => void;
};

const chineseFonts = [
  ["pingfang", "PingFang SC"],
  ["heiti", "Heiti SC"],
  ["songti", "Songti SC"],
  ["hybrid", "Serif + Sans"],
  ["noto", "Noto Sans CJK"],
  ["yahei", "Microsoft YaHei"],
];

const englishFonts = [
  ["latin-sans", "Helvetica Neue"],
  ["latin-serif", "Georgia"],
  ["latin-hybrid", "Serif + Sans"],
];

export function RenderToolbar({
  language,
  font,
  pdfUrl,
  isRendering,
  promptCopied,
  onLanguageChange,
  onFontChange,
  onCopyPrompt,
  onRender,
  onUpload,
}: Props) {
  const fonts = language === "en" ? englishFonts : chineseFonts;

  return (
    <nav className="toolbar" aria-label="Document actions">
      <div className="language-toggle" role="group" aria-label="Resume language">
        <button
          className={language === "zh-CN" ? "is-active" : undefined}
          type="button"
          aria-pressed={language === "zh-CN"}
          onClick={() => onLanguageChange("zh-CN")}
        >
          中文
        </button>
        <button
          className={language === "en" ? "is-active" : undefined}
          type="button"
          aria-pressed={language === "en"}
          onClick={() => onLanguageChange("en")}
        >
          EN
        </button>
      </div>

      <div className="toolbar-select">
        <Type size={15} strokeWidth={1.8} aria-hidden="true" />
        <label className="sr-only" htmlFor="font-select">
          Resume font
        </label>
        <select
          id="font-select"
          value={font}
          title="Resume font"
          onChange={(event) => onFontChange(event.target.value)}
        >
          {fonts.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <button
        className="header-button prompt-button"
        type="button"
        title={`Copy ${language === "en" ? "English" : "Chinese"} formatting prompt`}
        onClick={onCopyPrompt}
      >
        {promptCopied ? (
          <Check size={16} strokeWidth={1.9} aria-hidden="true" />
        ) : (
          <ClipboardCopy size={16} strokeWidth={1.7} aria-hidden="true" />
        )}
        <span>{promptCopied ? "Copied" : "Prompt"}</span>
      </button>

      <label className="header-button file-button" title="Import Markdown">
        <Upload size={16} strokeWidth={1.7} aria-hidden="true" />
        <span>Import</span>
        <input
          type="file"
          accept=".md,.markdown,text/markdown,text/plain"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onUpload(file);
            event.target.value = "";
          }}
        />
      </label>

      {pdfUrl && (
        <a
          className="header-button download-button"
          href={pdfUrl}
          download="resume.pdf"
          title="Download PDF"
        >
          <Download size={16} strokeWidth={1.7} aria-hidden="true" />
          <span>Download</span>
        </a>
      )}
      <button
        className="render-button"
        type="button"
        disabled={isRendering}
        onClick={onRender}
      >
        <FileOutput size={16} strokeWidth={1.8} aria-hidden="true" />
        <span className="button-label">
          {isRendering ? "Rendering…" : "Render PDF"}
        </span>
        <kbd>⌘ ↵</kbd>
      </button>
    </nav>
  );
}
