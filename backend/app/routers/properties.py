
import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import uuid4

router = APIRouter(
    prefix="/properties",
    tags=["Properties"]
)

# Permanent local JSON storage
DATA_DIR = Path(__file__).resolve().parents[2] / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

DATA_FILE = DATA_DIR / "properties.json"


def load_properties():
    if not DATA_FILE.exists():
        return {}

    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            data = json.load(file)

        return {
            item["property_id"]: item
            for item in data
        }

    except (json.JSONDecodeError, KeyError, TypeError):
        raise RuntimeError(
            "Properties data file is invalid. Please check properties.json."
        )


def save_properties():
    temporary_file = DATA_FILE.with_suffix(".tmp")

    with open(temporary_file, "w", encoding="utf-8") as file:
        json.dump(
            list(properties_db.values()),
            file,
            indent=4,
            ensure_ascii=False
        )

    temporary_file.replace(DATA_FILE)


properties_db = load_properties()


class Property(BaseModel):
    title: str
    description: str
    location: str
    rent: float
    electricity: float = 0
    water: float = 0
    maintenance: float = 0
    room_type: str
    amenities: List[str] = Field(default_factory=list)
    landlord_id: str
    image_url: Optional[str] = None


@router.post("/")
def create_property(property: Property):
    property_id = str(uuid4())

    property_data = property.model_dump()
    property_data["property_id"] = property_id
    property_data["available"] = True

    properties_db[property_id] = property_data

    save_properties()

    return {
        "message": "Property added successfully",
        "property": property_data
    }


@router.get("/")
def get_properties():
    return list(properties_db.values())


@router.get("/{property_id}")
def get_property(property_id: str):
    if property_id not in properties_db:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    return properties_db[property_id]
