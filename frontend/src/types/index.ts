export interface PdfFile {
  file_id: string
  filename: string
  page_count: number
  size: number
}

export interface MergeResult {
  merged_id: string
  filename: string
  page_count: number
  size: number
}

export interface UploadResponse extends PdfFile {}

export interface DeleteResponse {
  success: boolean
  message: string
}

export type SortDirection = 'up' | 'down'
