"""FastAPI server for the Broker PDF Platform."""
from __future__ import annotations
import os
import logging
import shutil
import uuid
from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI, APIRouter, Header, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from PIL import Image

from models import (
    Brand,
    Listing,
    ListingUpsert,
    PolishRequest,
    PolishResponse,
    Photo,
    now_iso,
    new_id,
)
from ai_service import polish_description
from pdf_service import generate_pdf, PDF_DIR, PHOTOS_DIR

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("brochure")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Broker PDF Platform")
api = APIRouter(prefix="/api")


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def get_session_id(x_session_id: Optional[str] = Header(default=None)) -> str:
    if not x_session_id:
        raise HTTPException(status_code=400, detail="Missing X-Session-Id header")
    return x_session_id


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------
@api.get("/")
async def root():
    return {"service": "broker-pdf-platform", "status": "ok"}


# ---------------------------------------------------------------------------
# Brand
# ---------------------------------------------------------------------------
@api.get("/brand", response_model=Brand)
async def get_brand(x_session_id: str = Header(...)):
    doc = await db.brands.find_one({"session_id": x_session_id}, {"_id": 0})
    if not doc:
        return Brand(session_id=x_session_id)
    return Brand(**doc)


@api.put("/brand", response_model=Brand)
async def put_brand(payload: Brand, x_session_id: str = Header(...)):
    payload.session_id = x_session_id
    payload.updated_at = now_iso()
    doc = payload.model_dump()
    await db.brands.update_one(
        {"session_id": x_session_id}, {"$set": doc}, upsert=True
    )
    return payload


# ---------------------------------------------------------------------------
# Listings
# ---------------------------------------------------------------------------
@api.get("/listings", response_model=List[Listing])
async def list_listings(x_session_id: str = Header(...)):
    docs = (
        await db.listings.find({"session_id": x_session_id}, {"_id": 0})
        .sort("created_at", -1)
        .to_list(length=500)
    )
    return [Listing(**d) for d in docs]


@api.post("/listings", response_model=Listing)
async def create_listing(x_session_id: str = Header(...)):
    listing = Listing(session_id=x_session_id)
    await db.listings.insert_one(listing.model_dump())
    return listing


@api.get("/listings/{listing_id}", response_model=Listing)
async def get_listing(listing_id: str, x_session_id: str = Header(...)):
    doc = await db.listings.find_one(
        {"id": listing_id, "session_id": x_session_id}, {"_id": 0}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Listing not found")
    return Listing(**doc)


@api.patch("/listings/{listing_id}", response_model=Listing)
async def update_listing(
    listing_id: str, payload: ListingUpsert, x_session_id: str = Header(...)
):
    update = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if not update:
        existing = await db.listings.find_one(
            {"id": listing_id, "session_id": x_session_id}, {"_id": 0}
        )
        if not existing:
            raise HTTPException(status_code=404, detail="Listing not found")
        return Listing(**existing)

    # Pydantic submodel -> dict
    if "details" in update and hasattr(update["details"], "model_dump"):
        update["details"] = update["details"].model_dump()
    if "photos" in update:
        update["photos"] = [
            p.model_dump() if hasattr(p, "model_dump") else p for p in update["photos"]
        ]
    if "nearby" in update:
        update["nearby"] = [
            n.model_dump() if hasattr(n, "model_dump") else n for n in update["nearby"]
        ]
    update["updated_at"] = now_iso()

    result = await db.listings.update_one(
        {"id": listing_id, "session_id": x_session_id}, {"$set": update}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Listing not found")

    doc = await db.listings.find_one(
        {"id": listing_id, "session_id": x_session_id}, {"_id": 0}
    )
    return Listing(**doc)


@api.delete("/listings/{listing_id}")
async def delete_listing(listing_id: str, x_session_id: str = Header(...)):
    doc = await db.listings.find_one(
        {"id": listing_id, "session_id": x_session_id}, {"_id": 0}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Listing not found")
    # Remove pdf file if exists
    pdf_file = PDF_DIR / f"{listing_id}.pdf"
    if pdf_file.exists():
        pdf_file.unlink()
    await db.listings.delete_one({"id": listing_id, "session_id": x_session_id})
    return {"ok": True}


# ---------------------------------------------------------------------------
# Photos
# ---------------------------------------------------------------------------
MAX_IMG_WIDTH = 1600


@api.post("/uploads/photo")
async def upload_photo(
    file: UploadFile = File(...), x_session_id: str = Header(...)
):
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=400, detail="Only JPG, PNG or WebP allowed")
    ext = ".jpg"
    if file.content_type == "image/png":
        ext = ".png"
    elif file.content_type == "image/webp":
        ext = ".webp"

    fname = f"{x_session_id[:8]}_{uuid.uuid4().hex}{ext}"
    target = PHOTOS_DIR / fname

    # Read + compress
    with target.open("wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        img = Image.open(target)
        if img.width > MAX_IMG_WIDTH:
            ratio = MAX_IMG_WIDTH / img.width
            new_size = (MAX_IMG_WIDTH, int(img.height * ratio))
            img = img.resize(new_size, Image.LANCZOS)
        if img.mode in ("RGBA", "P") and ext != ".png":
            img = img.convert("RGB")
        save_kwargs = {"quality": 85, "optimize": True} if ext in (".jpg", ".webp") else {}
        img.save(target, **save_kwargs)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Image post-processing failed: %s", exc)

    url = f"/api/uploads/file/{fname}"
    return {"url": url, "id": new_id()}


@api.get("/uploads/file/{filename}")
async def get_photo(filename: str):
    p = PHOTOS_DIR / filename
    if not p.exists():
        raise HTTPException(status_code=404, detail="Photo not found")
    return FileResponse(str(p))


# ---------------------------------------------------------------------------
# AI Polish (Claude Sonnet 4.5)
# ---------------------------------------------------------------------------
@api.post("/ai/polish", response_model=PolishResponse)
async def ai_polish(req: PolishRequest):
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="Empty text")
    try:
        polished = await polish_description(
            text=req.text,
            tone=req.tone,
            property_name=req.property_name,
            locality=req.locality,
        )
    except Exception as exc:  # noqa: BLE001
        logger.exception("Polish failed")
        raise HTTPException(status_code=502, detail=f"AI polish failed: {exc}")
    return PolishResponse(polished=polished)


# ---------------------------------------------------------------------------
# PDF generate + download
# ---------------------------------------------------------------------------
@api.post("/listings/{listing_id}/generate")
async def generate_listing_pdf(listing_id: str, x_session_id: str = Header(...)):
    listing_doc = await db.listings.find_one(
        {"id": listing_id, "session_id": x_session_id}, {"_id": 0}
    )
    if not listing_doc:
        raise HTTPException(status_code=404, detail="Listing not found")

    brand_doc = await db.brands.find_one({"session_id": x_session_id}, {"_id": 0}) or {
        "session_id": x_session_id
    }

    try:
        url = generate_pdf(listing_doc, brand_doc)
    except Exception as exc:  # noqa: BLE001
        logger.exception("PDF generation failed")
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {exc}")

    await db.listings.update_one(
        {"id": listing_id, "session_id": x_session_id},
        {"$set": {"pdf_url": url, "status": "generated", "updated_at": now_iso()}},
    )
    return {"pdf_url": url}


@api.get("/pdfs/file/{filename}")
async def get_pdf(filename: str):
    p = PDF_DIR / filename
    if not p.exists():
        raise HTTPException(status_code=404, detail="PDF not found")
    return FileResponse(str(p), media_type="application/pdf", filename=filename)


# ---------------------------------------------------------------------------
# Mount
# ---------------------------------------------------------------------------
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db():
    client.close()
