
import uuid
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, HTTPException

router = APIRouter(
    prefix="/uploads",
    tags=["Image Upload"]
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024


@router.post("/image")
async def upload_image(file: UploadFile = File(...)):

    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP images are allowed"
        )

    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="Empty image file")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image size must be less than 5 MB"
        )

    valid_signatures = (
        content.startswith(b"\xff\xd8\xff")
        or content.startswith(b"\x89PNG\r\n\x1a\n")
        or (
            content.startswith(b"RIFF")
            and content[8:12] == b"WEBP"
        )
    )

    if not valid_signatures:
        raise HTTPException(status_code=400, detail="Invalid image file")

    filename = f"{uuid.uuid4()}{extension}"
    file_path = UPLOAD_DIR / filename

    with open(file_path, "wb") as image:
        image.write(content)

    return {
        "message": "Image uploaded successfully",
        "filename": filename,
        "image_url": f"/uploads/files/{filename}"
    }
