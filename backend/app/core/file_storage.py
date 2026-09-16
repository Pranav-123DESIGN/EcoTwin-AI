import os
import uuid
from fastapi import UploadFile, HTTPException
from app.config import settings

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf", ".mp4"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB

def save_upload_file(upload_file: UploadFile) -> str:
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    file_ext = os.path.splitext(upload_file.filename)[1].lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{file_ext}'. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
        
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    destination_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    # Read and validate size
    contents = upload_file.file.read()
    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds maximum limit of 10MB"
        )
        
    with open(destination_path, "wb") as f:
        f.write(contents)
        
    return f"/uploads/{unique_filename}"
