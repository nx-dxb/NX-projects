"""End-to-end backend tests for Broker PDF Platform."""
import io
import os
import time
import uuid
from pathlib import Path

import pytest
import requests
from PIL import Image
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / "frontend" / ".env")
BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"


def _sid() -> str:
    return f"TEST_{uuid.uuid4().hex[:12]}"


@pytest.fixture(scope="module")
def session_id():
    return _sid()


@pytest.fixture(scope="module")
def headers(session_id):
    return {"X-Session-Id": session_id}


@pytest.fixture(scope="module")
def png_bytes():
    img = Image.new("RGB", (200, 150), (180, 140, 90))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


# ---------- Health ----------
def test_health():
    r = requests.get(f"{API}/", timeout=10)
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert data["service"] == "broker-pdf-platform"


# ---------- Brand ----------
def test_get_default_brand(headers, session_id):
    r = requests.get(f"{API}/brand", headers=headers, timeout=10)
    assert r.status_code == 200
    data = r.json()
    assert data["session_id"] == session_id
    assert data["agency_name"] == ""
    assert data["primary_color"] == "#8B6F47"


def test_put_brand(headers, session_id):
    payload = {
        "session_id": session_id,
        "agency_name": "TEST Estates",
        "broker_name": "Test Broker",
        "tagline": "Quiet luxury",
        "phone": "+91-9999999999",
        "email": "test@example.com",
        "rera_number": "RERA/TEST/001",
        "primary_color": "#AB8C5F",
        "secondary_color": "#222222",
    }
    r = requests.put(f"{API}/brand", json=payload, headers=headers, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["agency_name"] == "TEST Estates"
    assert data["rera_number"] == "RERA/TEST/001"
    assert data["primary_color"] == "#AB8C5F"

    # Verify persistence via GET
    r2 = requests.get(f"{API}/brand", headers=headers, timeout=10)
    assert r2.status_code == 200
    assert r2.json()["broker_name"] == "Test Broker"


def test_missing_session_header():
    r = requests.get(f"{API}/brand", timeout=10)
    # FastAPI Header(...) returns 422 (validation) when missing
    assert r.status_code in (400, 422)


# ---------- Listings CRUD ----------
@pytest.fixture(scope="module")
def created_listing(headers):
    r = requests.post(f"{API}/listings", headers=headers, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "id" in data and data["status"] == "draft"
    return data


def test_list_listings_contains_created(headers, created_listing):
    r = requests.get(f"{API}/listings", headers=headers, timeout=10)
    assert r.status_code == 200
    ids = [x["id"] for x in r.json()]
    assert created_listing["id"] in ids


def test_get_listing_by_id(headers, created_listing):
    r = requests.get(f"{API}/listings/{created_listing['id']}", headers=headers, timeout=10)
    assert r.status_code == 200
    assert r.json()["id"] == created_listing["id"]


def test_patch_listing_nested(headers, created_listing):
    payload = {
        "property_name": "TEST Skyline Residences",
        "listing_type": "sale",
        "property_type": "apartment",
        "details": {
            "bedrooms": 3,
            "bathrooms": 3,
            "balconies": 2,
            "car_parks": 2,
            "built_up_area": "1850 sq.ft",
            "price": "₹2.4 Cr",
            "locality": "Bandra West",
            "facing": "East",
            "floor": "14",
            "age": "New",
            "amenities": ["Pool", "Gym"],
        },
        "description_raw": "Spacious 3 BHK with balconies",
        "tone": "refined",
        "nearby": [
            {"category": "School", "name": "TEST International School", "distance": "1.2 km"},
            {"category": "Transit", "name": "TEST Metro", "distance": "0.5 km"},
        ],
        "photos": [],
        "cover_style": "editorial",
    }
    r = requests.patch(
        f"{API}/listings/{created_listing['id']}", json=payload, headers=headers, timeout=15
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["property_name"] == "TEST Skyline Residences"
    assert data["details"]["bedrooms"] == 3
    assert data["details"]["locality"] == "Bandra West"
    assert len(data["nearby"]) == 2
    assert data["cover_style"] == "editorial"


def test_listing_404(headers):
    r = requests.get(f"{API}/listings/does-not-exist-xyz", headers=headers, timeout=10)
    assert r.status_code == 404


# ---------- Photo upload ----------
def test_upload_photo_and_serve(headers, png_bytes, created_listing):
    files = {"file": ("test.png", png_bytes, "image/png")}
    r = requests.post(f"{API}/uploads/photo", files=files, headers=headers, timeout=30)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["url"].startswith("/api/uploads/file/")

    # Serve check
    file_url = f"{BASE_URL}{data['url']}"
    r2 = requests.get(file_url, timeout=15)
    assert r2.status_code == 200
    assert r2.content[:4] in (b"\x89PNG", b"\xff\xd8\xff\xe0", b"\xff\xd8\xff\xe1")

    # Attach to listing
    photo = {"id": str(uuid.uuid4()), "url": data["url"], "is_cover": True, "order": 0}
    r3 = requests.patch(
        f"{API}/listings/{created_listing['id']}",
        json={"photos": [photo], "cover_photo_id": photo["id"]},
        headers=headers,
        timeout=15,
    )
    assert r3.status_code == 200
    assert len(r3.json()["photos"]) == 1


def test_upload_rejects_bad_mime(headers):
    files = {"file": ("test.txt", b"hello", "text/plain")}
    r = requests.post(f"{API}/uploads/photo", files=files, headers=headers, timeout=10)
    assert r.status_code == 400


def test_photo_404():
    r = requests.get(f"{API}/uploads/file/nope-{uuid.uuid4().hex}.jpg", timeout=10)
    assert r.status_code == 404


# ---------- AI Polish ----------
def test_ai_polish():
    payload = {
        "text": "Beautiful 3 bhk apartment in bandra. Big balcony. Near metro. Sea view from living room.",
        "tone": "refined",
        "property_name": "Skyline Residences",
        "locality": "Bandra West",
    }
    r = requests.post(f"{API}/ai/polish", json=payload, timeout=90)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "polished" in data
    assert isinstance(data["polished"], str)
    assert len(data["polished"].strip()) > 30


def test_ai_polish_empty():
    r = requests.post(f"{API}/ai/polish", json={"text": "   "}, timeout=15)
    assert r.status_code == 400


# ---------- PDF generation ----------
def test_generate_pdf(headers, created_listing):
    r = requests.post(
        f"{API}/listings/{created_listing['id']}/generate", headers=headers, timeout=90
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["pdf_url"].endswith(".pdf")

    pdf_url = f"{BASE_URL}{data['pdf_url']}"
    # small retry for FS visibility
    for _ in range(3):
        rp = requests.get(pdf_url, timeout=30)
        if rp.status_code == 200:
            break
        time.sleep(1)
    assert rp.status_code == 200
    assert rp.content[:4] == b"%PDF"
    assert len(rp.content) > 1000


def test_pdf_404():
    r = requests.get(f"{API}/pdfs/file/nope-{uuid.uuid4().hex}.pdf", timeout=10)
    assert r.status_code == 404


# ---------- Session isolation ----------
def test_session_isolation(png_bytes):
    s1 = {"X-Session-Id": _sid()}
    s2 = {"X-Session-Id": _sid()}

    # Different brands
    requests.put(
        f"{API}/brand",
        json={"session_id": "ignored", "agency_name": "TEST Agency S1"},
        headers=s1,
        timeout=15,
    )
    requests.put(
        f"{API}/brand",
        json={"session_id": "ignored", "agency_name": "TEST Agency S2"},
        headers=s2,
        timeout=15,
    )
    b1 = requests.get(f"{API}/brand", headers=s1, timeout=10).json()
    b2 = requests.get(f"{API}/brand", headers=s2, timeout=10).json()
    assert b1["agency_name"] == "TEST Agency S1"
    assert b2["agency_name"] == "TEST Agency S2"
    assert b1["session_id"] != b2["session_id"]

    # S1 creates a listing; S2 should not see it nor access it
    l1 = requests.post(f"{API}/listings", headers=s1, timeout=15).json()
    listings_s2 = requests.get(f"{API}/listings", headers=s2, timeout=10).json()
    assert l1["id"] not in [x["id"] for x in listings_s2]
    r = requests.get(f"{API}/listings/{l1['id']}", headers=s2, timeout=10)
    assert r.status_code == 404


# ---------- Delete ----------
def test_delete_listing(headers, created_listing):
    r = requests.delete(f"{API}/listings/{created_listing['id']}", headers=headers, timeout=15)
    assert r.status_code == 200
    assert r.json().get("ok") is True
    # Verify removal
    r2 = requests.get(f"{API}/listings/{created_listing['id']}", headers=headers, timeout=10)
    assert r2.status_code == 404
