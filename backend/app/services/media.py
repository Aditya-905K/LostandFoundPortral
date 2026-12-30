import io
import os
import uuid
from pathlib import Path
from fastapi import HTTPException, UploadFile
from PIL import Image

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "storage/uploads"))
MAX_BYTES = 5 * 1024 * 1024
ALLOWED = {"JPEG": (".jpg", "image/jpeg"), "PNG": (".png", "image/png"), "WEBP": (".webp", "image/webp")}


def save_image(file: UploadFile) -> dict:
    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Image must be 5 MB or smaller")
    try:  # check the real content, not the filename or header
        with Image.open(io.BytesIO(data)) as img:
            fmt = img.format
            img.verify()
    except Exception:
        raise HTTPException(415, "File is not a valid image")
    if fmt not in ALLOWED:
        raise HTTPException(415, "Only JPEG, PNG and WEBP are allowed")
    ext, mime = ALLOWED[fmt]
    name = uuid.uuid4().hex + ext
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    (UPLOAD_DIR / name).write_bytes(data)
    return {"storage_path": name, "mime_type": mime, "size_bytes": len(data)}


def delete_image(name: str) -> None:
    (UPLOAD_DIR / name).unlink(missing_ok=True)
