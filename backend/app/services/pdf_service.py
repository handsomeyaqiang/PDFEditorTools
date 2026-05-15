import os
import uuid
import shutil
import tempfile
from typing import Dict, Optional
from pypdf import PdfReader, PdfWriter


# In-memory store for uploaded files
# { file_id: { "path": str, "filename": str, "page_count": int, "size": int } }
_uploaded_files: Dict[str, dict] = {}

# In-memory store for merged files
# { merged_id: { "path": str, "filename": str, "page_count": int, "size": int } }
_merged_files: Dict[str, dict] = {}

# Temp directory for storing PDFs
_temp_dir = tempfile.mkdtemp(prefix="pdf_merger_")


def save_uploaded_file(content: bytes, filename: str) -> dict:
    """Save an uploaded PDF file and return its metadata."""
    file_id = str(uuid.uuid4())
    file_path = os.path.join(_temp_dir, f"{file_id}.pdf")

    with open(file_path, "wb") as f:
        f.write(content)

    reader = PdfReader(file_path)
    page_count = len(reader.pages)
    size = os.path.getsize(file_path)

    _uploaded_files[file_id] = {
        "path": file_path,
        "filename": filename,
        "page_count": page_count,
        "size": size,
    }

    return {
        "file_id": file_id,
        "filename": filename,
        "page_count": page_count,
        "size": size,
    }


def get_uploaded_file(file_id: str) -> Optional[dict]:
    """Get metadata for an uploaded file."""
    return _uploaded_files.get(file_id)


def get_all_uploaded_files() -> list:
    """Get all uploaded file metadata."""
    result = []
    for file_id, info in _uploaded_files.items():
        result.append({
            "file_id": file_id,
            "filename": info["filename"],
            "page_count": info["page_count"],
            "size": info["size"],
        })
    return result


def delete_uploaded_file(file_id: str) -> bool:
    """Delete an uploaded file. Returns True if successful."""
    if file_id not in _uploaded_files:
        return False

    file_path = _uploaded_files[file_id]["path"]
    if os.path.exists(file_path):
        os.remove(file_path)

    del _uploaded_files[file_id]
    return True


def merge_pdfs(file_ids: list) -> dict:
    """Merge PDFs in the given order and return metadata of merged file."""
    # Validate all file IDs exist
    for file_id in file_ids:
        if file_id not in _uploaded_files:
            raise ValueError(f"File not found: {file_id}")

    writer = PdfWriter()

    for file_id in file_ids:
        file_path = _uploaded_files[file_id]["path"]
        reader = PdfReader(file_path)
        for page in reader.pages:
            writer.add_page(page)

    merged_id = str(uuid.uuid4())
    merged_path = os.path.join(_temp_dir, f"merged_{merged_id}.pdf")

    with open(merged_path, "wb") as f:
        writer.write(f)

    page_count = sum(len(PdfReader(_uploaded_files[fid]["path"]).pages) for fid in file_ids)
    size = os.path.getsize(merged_path)

    _merged_files[merged_id] = {
        "path": merged_path,
        "filename": "merged.pdf",
        "page_count": page_count,
        "size": size,
    }

    return {
        "merged_id": merged_id,
        "filename": "merged.pdf",
        "page_count": page_count,
        "size": size,
    }


def get_merged_file(merged_id: str) -> Optional[dict]:
    """Get metadata for a merged file."""
    return _merged_files.get(merged_id)


def cleanup():
    """Clean up the temp directory on shutdown."""
    shutil.rmtree(_temp_dir, ignore_errors=True)
