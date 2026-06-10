"""Pydantic models for the Broker PDF Platform."""
from __future__ import annotations
from datetime import datetime, timezone
from typing import Optional, List, Literal
from pydantic import BaseModel, Field, ConfigDict
import uuid


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


# ---------- Brand ----------
class Brand(BaseModel):
    model_config = ConfigDict(extra="ignore")
    session_id: str
    agency_name: str = ""
    broker_name: str = ""
    tagline: str = ""
    phone: str = ""
    email: str = ""
    rera_number: str = ""
    logo_data_url: str = ""  # base64 data URL
    primary_color: str = "#8B6F47"
    secondary_color: str = "#1A1814"
    updated_at: str = Field(default_factory=now_iso)


# ---------- Property listing ----------
class NearbyPlace(BaseModel):
    category: str = "Other"  # School / Hospital / Transit / Supermarket / Other
    name: str
    distance: str = ""  # e.g. "1.2 km"


class Photo(BaseModel):
    id: str = Field(default_factory=new_id)
    url: str  # served URL like /api/uploads/file/<filename>
    is_cover: bool = False
    order: int = 0


CoverStyle = Literal["quiet", "bold", "editorial", "architect", "heritage"]
Tone = Literal["refined", "warm", "modern", "investment", "heritage"]
ListingType = Literal["sale", "rent"]
PropertyType = Literal["apartment", "villa", "plot"]


class PropertyDetails(BaseModel):
    bedrooms: int = 0
    bathrooms: int = 0
    balconies: int = 0
    car_parks: int = 0
    built_up_area: str = ""  # e.g. "1850 sq.ft"
    price: str = ""  # e.g. "₹2.4 Cr"
    locality: str = ""
    facing: str = ""
    floor: str = ""
    age: str = ""
    amenities: List[str] = Field(default_factory=list)


class Listing(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=new_id)
    session_id: str
    property_name: str = ""
    listing_type: ListingType = "sale"
    property_type: PropertyType = "apartment"
    details: PropertyDetails = Field(default_factory=PropertyDetails)
    description_raw: str = ""
    description_polished: str = ""
    tone: Tone = "refined"
    photos: List[Photo] = Field(default_factory=list)
    cover_photo_id: Optional[str] = None
    cover_style: CoverStyle = "quiet"
    nearby: List[NearbyPlace] = Field(default_factory=list)
    status: Literal["draft", "generated"] = "draft"
    pdf_url: str = ""
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


# ---------- Request payloads ----------
class PolishRequest(BaseModel):
    text: str
    tone: Tone = "refined"
    property_name: str = ""
    locality: str = ""


class PolishResponse(BaseModel):
    polished: str


class ListingUpsert(BaseModel):
    """Partial-update payload for a listing draft."""
    property_name: Optional[str] = None
    listing_type: Optional[ListingType] = None
    property_type: Optional[PropertyType] = None
    details: Optional[PropertyDetails] = None
    description_raw: Optional[str] = None
    description_polished: Optional[str] = None
    tone: Optional[Tone] = None
    photos: Optional[List[Photo]] = None
    cover_photo_id: Optional[str] = None
    cover_style: Optional[CoverStyle] = None
    nearby: Optional[List[NearbyPlace]] = None
