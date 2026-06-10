"""PDF generation via WeasyPrint + Jinja2."""
from __future__ import annotations
import os
import base64
from pathlib import Path
from jinja2 import Environment, FileSystemLoader, select_autoescape
from weasyprint import HTML

BASE_DIR = Path(__file__).parent
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"
PDF_DIR = STATIC_DIR / "pdfs"
PHOTOS_DIR = STATIC_DIR / "photos"
PDF_DIR.mkdir(parents=True, exist_ok=True)
PHOTOS_DIR.mkdir(parents=True, exist_ok=True)

env = Environment(
    loader=FileSystemLoader(str(TEMPLATES_DIR)),
    autoescape=select_autoescape(["html"]),
)


def _file_url(path: Path) -> str:
    return path.resolve().as_uri()


def _photo_path_from_url(url: str) -> Path | None:
    """Convert /api/uploads/file/<name> -> backend/static/photos/<name>."""
    if not url:
        return None
    name = url.rsplit("/", 1)[-1]
    p = PHOTOS_DIR / name
    return p if p.exists() else None


def generate_pdf(listing: dict, brand: dict) -> str:
    """Render listing as PDF, return URL path."""
    # Resolve photo URLs to file:// URIs for WeasyPrint
    photos = []
    cover_url = None
    for ph in sorted(listing.get("photos", []), key=lambda p: p.get("order", 0)):
        local = _photo_path_from_url(ph["url"])
        if not local:
            continue
        file_uri = _file_url(local)
        photos.append({**ph, "file_uri": file_uri})
        if ph.get("id") == listing.get("cover_photo_id"):
            cover_url = file_uri

    if not cover_url and photos:
        cover_url = photos[0]["file_uri"]

    # Logo
    logo_data_url = brand.get("logo_data_url") or ""

    template = env.get_template("brochure.html")
    html_str = template.render(
        listing=listing,
        brand=brand,
        photos=photos,
        cover_url=cover_url,
        logo_data_url=logo_data_url,
        primary_color=brand.get("primary_color", "#8B6F47"),
        secondary_color=brand.get("secondary_color", "#1A1814"),
    )

    out_name = f"{listing['id']}.pdf"
    out_path = PDF_DIR / out_name
    HTML(string=html_str, base_url=str(BASE_DIR)).write_pdf(str(out_path))
    return f"/api/pdfs/file/{out_name}"
