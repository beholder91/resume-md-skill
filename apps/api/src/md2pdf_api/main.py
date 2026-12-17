from fastapi import FastAPI, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from resume_md import RenderOptions, render_pdf
from resume_md.fonts import list_font_presets

from .schemas import FontResponse, RenderRequest, ThemeResponse


app = FastAPI(
    title="ResumeMD API",
    description="无状态中英文 Markdown 简历 PDF 渲染服务",
    version="0.1.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/api/v1/health")
def health():
    return {"status": "ok"}


@app.get("/api/v1/themes", response_model=list[ThemeResponse])
def themes():
    return [{"id": "minimal", "name": "ResumeMD", "description": "自然分页"}]


@app.get("/api/v1/fonts", response_model=list[FontResponse])
def fonts():
    return list_font_presets()


@app.post("/api/v1/render")
async def render(request: RenderRequest):
    try:
        result = await run_in_threadpool(
            render_pdf,
            request.markdown,
            RenderOptions(
                line_height=request.line_height,
                spacing_scale=request.spacing_scale,
                font=request.font,
                language=request.language,
                body_font_pt=request.body_font_pt,
            ),
        )
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    return Response(
        content=result.pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'inline; filename="resume.pdf"',
            "X-MD2PDF-Pages": str(result.metrics.pages),
            "X-MD2PDF-Fill": f"{result.metrics.fill_ratio:.4f}",
            "X-MD2PDF-Font-Size": f"{result.metrics.body_font_pt:.2f}",
            "X-MD2PDF-Links": str(result.quality.links),
            "X-MD2PDF-Language": result.language.value,
            "Cache-Control": "no-store",
        },
    )
