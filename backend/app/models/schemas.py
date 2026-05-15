from pydantic import BaseModel
from typing import List


class FileInfo(BaseModel):
    file_id: str
    filename: str
    page_count: int
    size: int  # bytes


class UploadResponse(BaseModel):
    file_id: str
    filename: str
    page_count: int
    size: int


class MergeRequest(BaseModel):
    file_ids: List[str]


class MergeResponse(BaseModel):
    merged_id: str
    filename: str
    page_count: int
    size: int


class DeleteResponse(BaseModel):
    success: bool
    message: str


class ErrorResponse(BaseModel):
    detail: str
