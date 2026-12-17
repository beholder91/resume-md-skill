from typing import Literal, Optional

from pydantic import BaseModel, Field

from resume_md import DocumentLanguage, FontPreset


class RenderRequest(BaseModel):
    markdown: str = Field(min_length=1, max_length=100_000)
    theme: Literal["minimal"] = "minimal"
    font: FontPreset = FontPreset.PINGFANG
    language: DocumentLanguage = DocumentLanguage.CHINESE
    body_font_pt: float = Field(default=10.5, ge=8.5, le=14)
    line_height: Optional[float] = Field(default=None, gt=0, allow_inf_nan=False)
    spacing_scale: float = Field(default=1, gt=0, allow_inf_nan=False)


class ThemeResponse(BaseModel):
    id: str
    name: str
    description: str


class FontResponse(BaseModel):
    id: str
    name: str
