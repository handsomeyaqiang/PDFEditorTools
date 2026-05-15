import axios from 'axios'
import type { PdfFile, UploadResponse, MergeResult, DeleteResponse } from '../types'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
})

export const uploadPdf = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post<UploadResponse>('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export const uploadPdfs = async (files: File[]): Promise<UploadResponse[]> => {
  const results: UploadResponse[] = []
  for (const file of files) {
    const result = await uploadPdf(file)
    results.push(result)
  }
  return results
}

export const listFiles = async (): Promise<PdfFile[]> => {
  const res = await api.get<PdfFile[]>('/files')
  return res.data
}

export const deleteFile = async (fileId: string): Promise<DeleteResponse> => {
  const res = await api.delete<DeleteResponse>(`/files/${fileId}`)
  return res.data
}

export const mergePdfs = async (fileIds: string[]): Promise<MergeResult> => {
  const res = await api.post<MergeResult>('/merge', { file_ids: fileIds })
  return res.data
}

export const getFileUrl = (fileId: string): string => `/api/files/${fileId}`
export const getMergedUrl = (mergedId: string): string => `/api/merged/${mergedId}`
export const getDownloadUrl = (mergedId: string): string => `/api/merged/${mergedId}/download`

export default api
