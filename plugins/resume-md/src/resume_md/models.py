from dataclasses import dataclass
from enum import Enum
from math import isfinite
from typing import Optional


class DocumentLanguage(str, Enum):
    AUTO = "auto"
    CHINESE = "zh-CN"
    ENGLISH = "en"


class TypographyStyle(str, Enum):
    AUTO = "auto"
    SANS = "sans"
    SERIF = "serif"
    HYBRID = "hybrid"


class FontPreset(str, Enum):
    PINGFANG = "pingfang"
    HEITI = "heiti"
    SONGTI = "songti"
    HYBRID = "hybrid"
    NOTO = "noto"
    YAHEI = "yahei"
    LATIN_SANS = "latin-sans"
    LATIN_SERIF = "latin-serif"
    LATIN_HYBRID = "latin-hybrid"


@dataclass(frozen=True)
class RenderOptions:
    language: DocumentLanguage = DocumentLanguage.AUTO
    style: TypographyStyle = TypographyStyle.AUTO
    body_font_pt: float = 10.5

    line_height: Optional[float] = None
    spacing_scale: float = 1.0
    font: Optional[FontPreset] = None

    def validate(self) -> None:
        if not 8.5 <= self.body_font_pt <= 14:
            raise ValueError("正文字号必须在 8.5pt 到 14pt 之间。")
        if self.line_height is not None and (not isfinite(self.line_height) or self.line_height <= 0):
            raise ValueError("行距倍数必须是有限正数。")
        if not isfinite(self.spacing_scale) or self.spacing_scale <= 0:
            raise ValueError("段落间距比例必须是有限正数。")


@dataclass(frozen=True)
class RenderMetrics:
    pages: int
    body_font_pt: float
    density: float
    fill_ratio: float
    section_top_pt: float
    line_height: float
    spacing_scale: float


@dataclass(frozen=True)
class QualityReport:
    pages: int
    extracted_characters: int
    cjk_compatibility_characters: int
    links: int


@dataclass(frozen=True)
class RenderResult:
    pdf: bytes
    metrics: RenderMetrics
    quality: QualityReport
    language: DocumentLanguage
    style: TypographyStyle
    font_label: str
