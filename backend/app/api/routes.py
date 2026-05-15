from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from typing import List

from app.models.schemas import (
    UploadResponse,
    MergeRequest,
    MergeResponse,
    DeleteResponse,
    FileInfo,
)
from app.services import pdf_service

router = APIRouter(prefix="/api")


@router.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    """Upload a single PDF file."""
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="File is empty")

    result = pdf_service.save_uploaded_file(content, file.filename)
    return UploadResponse(**result)


@router.post("/upload/batch", response_model=List[UploadResponse])
async def upload_pdfs_batch(files: List[UploadFile] = File(...)):
    """Upload multiple PDF files at once."""
    results = []
    for file in files:
        if not file.filename or not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail=f"File '{file.filename}' is not a PDF",
            )
        content = await file.read()
        result = pdf_service.save_uploaded_file(content, file.filename)
        results.append(UploadResponse(**result))
    return results


@router.get("/files", response_model=List[FileInfo])
async def list_files():
    """List all uploaded files."""
    files = pdf_service.get_all_uploaded_files()
    return [FileInfo(**f) for f in files]


@router.get("/files/{file_id}")
async def get_file(file_id: str):
    """Stream an uploaded PDF file for preview."""
    file_info = pdf_service.get_uploaded_file(file_id)
    if not file_info:
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        path=file_info["path"],
        media_type="application/pdf",
        filename=file_info["filename"],
        headers={"Content-Disposition": "inline"},
    )


@router.delete("/files/{file_id}", response_model=DeleteResponse)
async def delete_file(file_id: str):
    """Delete an uploaded file."""
    success = pdf_service.delete_uploaded_file(file_id)
    if not success:
        raise HTTPException(status_code=404, detail="File not found")
    return DeleteResponse(success=True, message="File deleted successfully")


@router.post("/merge", response_model=MergeResponse)
async def merge_pdfs(request: MergeRequest):
    """Merge PDFs in the given order."""
    if len(request.file_ids) < 2:
        raise HTTPException(
            status_code=400, detail="At least 2 files are required for merging"
        )

    result = pdf_service.merge_pdfs(request.file_ids)
    return MergeResponse(**result)


@router.get("/merged/{merged_id}")
async def get_merged_file(merged_id: str):
    """Stream the merged PDF file."""
    file_info = pdf_service.get_merged_file(merged_id)
    if not file_info:
        raise HTTPException(status_code=404, detail="Merged file not found")

    return FileResponse(
        path=file_info["path"],
        media_type="application/pdf",
        filename=file_info["filename"],
        headers={"Content-Disposition": "inline"},
    )


@router.get("/merged/{merged_id}/download")
async def download_merged_file(merged_id: str):
    """Download the merged PDF file."""
    file_info = pdf_service.get_merged_file(merged_id)
    if not file_info:
        raise HTTPException(status_code=404, detail="Merged file not found")

    return FileResponse(
        path=file_info["path"],
        media_type="application/pdf",
        filename=file_info["filename"],
        headers={"Content-Disposition": f'attachment; filename="{file_info["filename"]}"'},
    )
