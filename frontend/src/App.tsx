import React, { useState, useCallback, useRef } from 'react'
import { Files } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import DropZone from '@/components/DropZone'
import PdfList from '@/components/PdfList'
import PdfPreview from '@/components/PdfPreview'
import MergePanel from '@/components/MergePanel'
import { uploadPdf, deleteFile as apiDeleteFile, mergePdfs, getDownloadUrl } from '@/lib/api'
import type { PdfFile, UploadResponse, MergeResult } from '@/types'

export default function App() {
  const [files, setFiles] = useState<PdfFile[]>([])
  const [merging, setMerging] = useState(false)
  const [progress, setProgress] = useState(0)
  const [mergeResult, setMergeResult] = useState<MergeResult | null>(null)
  const [previewFile, setPreviewFile] = useState<PdfFile | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [mergedPreviewOpen, setMergedPreviewOpen] = useState(false)
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── Upload ──────────────────────────────────────────────────────────
  const handleUpload = useCallback(async (rawFiles: File[]): Promise<UploadResponse[]> => {
    const results: UploadResponse[] = []
    for (const file of rawFiles) {
      const res = await uploadPdf(file)
      results.push(res)
    }
    return results
  }, [])

  const handleUploadComplete = useCallback(
    async (responses: UploadResponse[]) => {
      const newFiles = responses.map((r) => ({
        file_id: r.file_id,
        filename: r.filename,
        page_count: r.page_count,
        size: r.size,
      }))
      setFiles((prev) => [...prev, ...newFiles])
    },
    []
  )

  // Wrap upload to also handle completion
  const handleUploadWithCompletion = useCallback(
    async (rawFiles: File[]) => {
      const responses = await handleUpload(rawFiles)
      await handleUploadComplete(responses)
      return responses
    },
    [handleUpload, handleUploadComplete]
  )

  // ── Reorder ─────────────────────────────────────────────────────────
  const handleReorder = useCallback((newFiles: PdfFile[]) => {
    setFiles(newFiles)
  }, [])

  // ── Delete ─────────────────────────────────────────────────────────
  const handleDelete = useCallback(
    async (fileId: string) => {
      await apiDeleteFile(fileId)
      setFiles((prev) => prev.filter((f) => f.file_id !== fileId))
    },
    []
  )

  // ── Preview ─────────────────────────────────────────────────────────
  const handlePreview = useCallback((file: PdfFile) => {
    setPreviewFile(file)
    setPreviewOpen(true)
  }, [])

  // ── Merge ───────────────────────────────────────────────────────────
  const handleMerge = useCallback(async () => {
    if (files.length < 2 || merging) return

    setMerging(true)
    setProgress(0)
    setMergeResult(null)

    // Animate progress bar (server-side, simulate progress)
    progressTimerRef.current = setInterval(() => {
      setProgress((p) => Math.min(p + Math.random() * 20, 90))
    }, 200)

    try {
      const result = await mergePdfs(files.map((f) => f.file_id))
      clearInterval(progressTimerRef.current!)
      setProgress(100)
      setMergeResult(result)
    } catch (err) {
      clearInterval(progressTimerRef.current!)
      console.error('Merge failed:', err)
    } finally {
      setMerging(false)
    }
  }, [files, merging])

  const handleDownload = useCallback(() => {
    if (mergeResult) {
      window.open(getDownloadUrl(mergeResult.merged_id), '_self')
    }
  }, [mergeResult])

  const handleClearResult = useCallback(() => {
    setMergeResult(null)
    setProgress(0)
  }, [])

  const handleMergedPreviewOpen = useCallback((open: boolean) => {
    setMergedPreviewOpen(open)
  }, [])

  // ── Stats ───────────────────────────────────────────────────────────
  const totalPages = files.reduce((sum, f) => sum + f.page_count, 0)

  return (
    <div className="min-h-screen bg-[#FAF5FF] font-sans">
      {/* Background decoration — multi-layer orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-48 -right-48 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-violet-200/30 to-purple-300/20 blur-3xl" />
        <div className="absolute -bottom-48 -left-48 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-violet-300/20 to-indigo-200/15 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-violet-100/20 blur-3xl" />
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `radial-gradient(circle, #7C3AED 1px, transparent 1px)`,
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-3xl mx-auto px-4 py-12 flex flex-col gap-6">

        {/* Header */}
        <div className="text-center mb-2 animate-fade-in">
          {/* Icon with glow ring */}
          <div className="inline-flex items-center justify-center mb-5 relative">
            <div className="absolute inset-0 rounded-3xl bg-primary/10 blur-xl scale-150 animate-pulse-slow" />
            <div className="relative flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-violet-lg">
              <Files className="w-10 h-10 text-white drop-shadow" />
            </div>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-violet-500 bg-clip-text text-transparent">
            PDF 合并工具
          </h1>
          <p className="text-muted-foreground mt-3 text-sm tracking-wide">
            拖拽上传 &nbsp;·&nbsp; 自由排序 &nbsp;·&nbsp; 一键合并下载
          </p>

          {/* Feature badges */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {['本地处理', '免费使用', '隐私安全'].map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-100/80 text-violet-600 text-xs font-medium border border-violet-200/60"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 inline-block" />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Upload card */}
        <Card className="animate-slide-up border-violet-200/60 shadow-violet-sm hover:shadow-violet transition-shadow duration-300" style={{ animationDelay: '50ms' }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-violet-100 text-violet-600">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </span>
              上传 PDF 文件
            </CardTitle>
            <CardDescription>点击选择或拖拽文件到下方区域，支持批量上传</CardDescription>
          </CardHeader>
          <CardContent>
            <DropZone
              onUpload={handleUploadWithCompletion}
              disabled={merging}
            />
          </CardContent>
        </Card>

        {/* File list card */}
        {files.length > 0 && (
          <Card className="animate-slide-up border-violet-200/60 shadow-violet-sm hover:shadow-violet transition-shadow duration-300" style={{ animationDelay: '100ms' }}>
            <CardContent className="pt-6">
              <PdfList
                files={files}
                onReorder={handleReorder}
                onDelete={handleDelete}
                onPreview={handlePreview}
                disabled={merging}
              />
            </CardContent>
          </Card>
        )}

        {/* Merge panel */}
        {files.length > 0 && (
          <Card className="animate-slide-up border-violet-200/60 shadow-violet-sm hover:shadow-violet transition-shadow duration-300 overflow-hidden" style={{ animationDelay: '150ms' }}>
            {/* Subtle top gradient accent */}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-violet-400 to-transparent" />
            <CardHeader className="pb-3 pt-5">
              <CardTitle className="text-base flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-violet-100 text-violet-600">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </span>
                合并文件
              </CardTitle>
              <CardDescription>
                已选 <span className="font-semibold text-violet-600">{files.length}</span> 个文件 &nbsp;·&nbsp; 共 <span className="font-semibold text-violet-600">{totalPages}</span> 页
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MergePanel
                fileCount={files.length}
                totalPages={totalPages}
                merging={merging}
                progress={progress}
                result={mergeResult}
                onMerge={handleMerge}
                onPreview={() => handleMergedPreviewOpen(true)}
                onDownload={handleDownload}
                onClearResult={handleClearResult}
              />
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground/40 mt-2 pb-4 flex items-center justify-center gap-1.5">
          <svg className="w-3 h-3 text-violet-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          文件仅在本地服务器临时存储，处理完成后自动清除
        </div>
      </div>

      {/* PDF preview modal */}
      <PdfPreview
        file={previewFile}
        open={previewOpen}
        onOpenChange={(open) => {
          setPreviewOpen(open)
          if (!open) setPreviewFile(null)
        }}
      />

      {/* Merged PDF preview modal */}
      <PdfPreview
        file={null}
        open={mergedPreviewOpen}
        onOpenChange={handleMergedPreviewOpen}
        mergedMode
        mergedId={mergeResult?.merged_id}
      />
    </div>
  )
}
