export type RenderInput = {
  markdown: string;
  theme: string;
  font: string;
  language: "zh-CN" | "en";
};

export type RenderMeta = {
  pages: number;
  fill: number;
  fontSize: number;
  links: number;
};

export type RenderOutput = {
  blob: Blob;
  meta: RenderMeta;
};

export async function renderResume(
  input: RenderInput,
  signal?: AbortSignal,
): Promise<RenderOutput> {
  const response = await fetch("/api/v1/render", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });

  if (!response.ok) {
    let message = "Couldn’t render this document. Check the Markdown and try again.";
    try {
      const payload = (await response.json()) as { detail?: string };
      if (payload.detail && /^[\x00-\x7F]*$/.test(payload.detail)) {
        message = payload.detail;
      }
    } catch {
      // 错误响应不是 JSON 时保留提示。
    }
    throw new Error(message);
  }

  return {
    blob: await response.blob(),
    meta: {
      pages: Number(response.headers.get("X-MD2PDF-Pages") ?? 1),
      fill: Number(response.headers.get("X-MD2PDF-Fill") ?? 0),
      fontSize: Number(response.headers.get("X-MD2PDF-Font-Size") ?? 0),
      links: Number(response.headers.get("X-MD2PDF-Links") ?? 0),
    },
  };
}
