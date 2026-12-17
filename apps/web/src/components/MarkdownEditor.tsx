import CodeMirror from "@uiw/react-codemirror";
import { markdown } from "@codemirror/lang-markdown";
import { EditorView } from "@codemirror/view";

type Props = {
  value: string;
  zoom: number;
  onChange: (value: string) => void;
};

const editorTheme = EditorView.theme({
  "&": {
    height: "100%",
    backgroundColor: "#fffefa",
    color: "#2b2f2b",
    fontSize: "inherit",
  },
  ".cm-content": {
    padding: "24px 28px 72px",
    caretColor: "#52665a",
    fontFamily:
      '"SFMono-Regular", "Cascadia Code", "Roboto Mono", "PingFang SC", monospace',
    lineHeight: "1.7",
  },
  ".cm-scroller": {
    overflow: "auto",
    scrollbarColor: "#c8ccc8 transparent",
    scrollbarWidth: "thin",
  },
  ".cm-gutters": {
    backgroundColor: "#faf9f6",
    color: "#a5aaa5",
    borderRight: "1px solid rgba(44, 53, 47, 0.07)",
  },
  ".cm-activeLine, .cm-activeLineGutter": {
    backgroundColor: "rgba(116, 135, 122, 0.065)",
  },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
    backgroundColor: "rgba(116, 135, 122, 0.17)",
  },
  "&.cm-focused": {
    outline: "none",
  },
});

export function MarkdownEditor({ value, zoom, onChange }: Props) {
  return (
    <div
      className="markdown-editor"
      style={{ fontSize: `${(14 * zoom) / 100}px` }}
    >
      <CodeMirror
        aria-label="Markdown resume editor"
        value={value}
        height="100%"
        extensions={[markdown(), editorTheme, EditorView.lineWrapping]}
        onChange={onChange}
        basicSetup={{
          foldGutter: false,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
        }}
      />
    </div>
  );
}
