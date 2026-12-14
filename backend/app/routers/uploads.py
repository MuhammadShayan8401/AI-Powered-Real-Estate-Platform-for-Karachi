from fastapi import APIRouter, HTTPException

from .. import storage
from ..schemas import UploadIn, UploadOut
from ..security import CurrentUser

router = APIRouter(prefix="/api/uploads", tags=["uploads"])


@router.post("", response_model=UploadOut, status_code=201)
async def upload_image(body: UploadIn, _: CurrentUser):
    """Stores one JPEG/PNG/WebP (sent as a data URI, max 3 MB, header-checked) and returns its path (/uploads/...)."""
    try:
        raw, mime = storage.decode_data_url(body.data_url)
    except ValueError as e:
        raise HTTPException(422, str(e))
    return UploadOut(url=storage.save_image(raw, mime))
