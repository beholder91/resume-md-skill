from pathlib import Path

from fastapi.testclient import TestClient

from md2pdf_api.main import app


FIXTURE = Path(__file__).parents[3] / "examples" / "zh-product-designer.md"


def test_render_endpoint_returns_pdf():
    client = TestClient(app)
    response = client.post(
        "/api/v1/render",
        json={"markdown": FIXTURE.read_text(encoding="utf-8")},
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert response.headers["cache-control"] == "no-store"
    assert response.content.startswith(b"%PDF")


def test_render_endpoint_accepts_english_language_and_font():
    client = TestClient(app)
    response = client.post(
        "/api/v1/render",
        json={
            "markdown": """# Alex Morgan

**Software Engineer**

alex@example.com | London

## Experience

### Example Company | Engineer

London | January 2023 - Present

- Built an internal tool.
""",
            "language": "en",
            "font": "latin-sans",
        },
    )

    assert response.status_code == 200
    assert response.headers["x-md2pdf-language"] == "en"
    assert response.content.startswith(b"%PDF")


def test_web_presets_and_validation():
    client = TestClient(app)
    fonts = client.get("/api/v1/fonts").json()
    assert len(fonts) == 9
    assert client.get("/api/v1/themes").json()[0]["id"] == "minimal"
    for options in ({"font": "unknown"}, {"theme": "unknown"}, {"line_height": 0}):
        response = client.post("/api/v1/render", json={"markdown": "# Demo", **options})
        assert response.status_code == 422


def test_web_and_cli_use_same_renderer():
    from resume_md import FontPreset, RenderOptions, render_pdf

    markdown = FIXTURE.read_text(encoding="utf-8")
    options = RenderOptions(font=FontPreset.SONGTI, spacing_scale=0.95)
    expected = render_pdf(markdown, options)
    response = TestClient(app).post(
        "/api/v1/render",
        json={"markdown": markdown, "font": "songti", "spacing_scale": 0.95},
    )
    assert response.status_code == 200
    assert int(response.headers["x-md2pdf-pages"]) == expected.metrics.pages
    assert response.headers["x-md2pdf-fill"] == f"{expected.metrics.fill_ratio:.4f}"
