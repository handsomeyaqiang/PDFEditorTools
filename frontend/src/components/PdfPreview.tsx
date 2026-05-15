import React, { useState, useCallback, useEffect, useRef } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Download,
  FileText,
  Loader2,
  Maximize2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PdfFile } from '@/types'
import { getFileUrl, getDownloadUrl } from '@/lib/api'
import type { PDFDocumentProxy } from 'pdfjs-dist'

// Configure pdfjs worker — serve from Vite public dir (stable, no CDN needed)
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

interface PdfPreviewProps {
  file: PdfFile | null
  open: boolean
  onOpenChange: (open: boolean) => void
  mergedMode?: boolean
  mergedId?: string
}

const MIN_SCALE = 0.5
const MAX_SCALE = 2.0
const SCALE_STEP = 0.25

export default function PdfPreview({
  file,
  open,
  onOpenChange,
  mergedMode,
  mergedId,
}: PdfPreviewProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [scale, setScale] = useState(1.0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const pageNaturalWidthRef = useRef<number>(0)
  const fitScaleRef = useRef<number>(1.0)

  /** 根据容器宽度和 PDF 页面原始宽度计算 fit-to-width 缩放比例 */
  const calculateFitScale = useCallback(() => {
    if (pageNaturalWidthRef.current <= 0 || !containerRef.current) return 1.0
    const containerWidth = containerRef.current.clientWidth
    // 内容区有 px-6 (24px * 2 = 48px) 的水平内边距
    const padding = 48
    const availableWidth = containerWidth - padding
    const fitScale = availableWidth / pageNaturalWidthRef.current
    return Math.max(MIN_SCALE, Math.min(MAX_SCALE, fitScale))
  }, [])

  const onDocumentLoadSuccess = useCallback(
    async (pdf: PDFDocumentProxy) => {
      setNumPages(pdf.numPages)
      setCurrentPage(1)
      setLoading(false)
      setError(null)

      try {
        // 获取首页的自然宽度，用于计算自适应缩放
        const page = await pdf.getPage(1)
        const viewport = page.getViewport({ scale: 1 })
        pageNaturalWidthRef.current = viewport.width

        // 等待布局完成后测量容器宽度
        requestAnimationFrame(() => {
          const fit = calculateFitScale()
          fitScaleRef.current = fit
          setScale(fit)
        })
      } catch {
        // 获取页面尺寸失败时回退到 scale 1.0
      }
    },
    [calculateFitScale]
  )

  const onDocumentLoadError = useCallback(() => {
    setLoading(false)
    setError('无法加载 PDF 文件，请稍后重试')
  }, [])

  const handleClose = useCallback(() => {
    onOpenChange(false)
    setCurrentPage(1)
    setScale(1.0)
    setLoading(false)
    setError(null)
    pageNaturalWidthRef.current = 0
    fitScaleRef.current = 1.0
  }, [onOpenChange])

  const handlePrev = () => {
    setCurrentPage((p) => Math.max(1, p - 1))
  }

  const handleNext = () => {
    setCurrentPage((p) => Math.min(numPages, p + 1))
  }

  const handleZoomIn = () => {
    setScale((s) => Math.min(MAX_SCALE, +(s + SCALE_STEP).toFixed(2)))
  }

  const handleZoomOut = () => {
    setScale((s) => Math.max(MIN_SCALE, +(s - SCALE_STEP).toFixed(2)))
  }

  /** 适应宽度：重新计算并应用 fit-to-width 缩放 */
  const handleFitToWidth = () => {
    const fit = calculateFitScale()
    fitScaleRef.current = fit
    setScale(fit)
  }

  const isZoomedIn = scale > fitScaleRef.current + 0.01

  useEffect(() => {
    if (pageRef.current) {
      const pageElement = pageRef.current
      // 当放大超过适应宽度时，允许内容自然溢出以产生水平滚动条
      // 当缩放等于或小于适应宽度时，保持 minWidth:0 避免默认溢出
      if (isZoomedIn) {
        pageElement.style.minWidth = 'min-content'
      } else {
        pageElement.style.minWidth = '0'
      }
    }
  }, [pageRef, scale, currentPage, isZoomedIn])

  const handleDownload = () => {
    if (mergedMode && mergedId) {
      window.open(getDownloadUrl(mergedId), '_blank')
    } else if (file) {
      window.open(getFileUrl(file.file_id), '_blank')
    }
  }

  const src = mergedMode && mergedId
    ? getFileUrl(mergedId).replace('/files/', '/merged/')
    : file
    ? getFileUrl(file.file_id)
    : ''

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-4xl flex flex-col max-h-[90vh] border-violet-200/60 shadow-violet-lg overflow-hidden">
        {/* Header gradient accent */}
        <div className="h-0.5 bg-gradient-to-r from-violet-400 via-purple-500 to-violet-400 shrink-0" />

        {/* Header */}
        <DialogHeader className="px-6 pt-4 pb-0 shrink-0 bg-gradient-to-b from-white to-violet-50/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-red-100 to-orange-50 text-red-400 shrink-0 border border-red-100/60">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-sm font-bold truncate text-violet-900">
                  {mergedMode ? '合并后的 PDF' : (file?.filename || 'PDF 预览')}
                </DialogTitle>
                {numPages > 0 && (
                  <DialogDescription className="text-xs mt-0.5">
                    共 {numPages} 页 · 当前第 {currentPage} 页
                  </DialogDescription>
                )}
              </div>
            </div>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-violet-400 hover:text-primary hover:bg-primary/10 transition-all duration-200 hover:scale-110 shrink-0"
              title="下载文件"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Toolbar */}
          <div className="flex items-center justify-between mt-3 pt-3 pb-3 border-t border-violet-100/60">
            {/* Page navigation */}
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrev}
                disabled={currentPage <= 1 || loading}
                className="flex items-center justify-center w-8 h-8 rounded-lg text-violet-500 hover:bg-violet-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-[90px] justify-center">
                <input
                  type="number"
                  min={1}
                  max={numPages}
                  value={currentPage}
                  onChange={(e) => {
                    const v = parseInt(e.target.value)
                    if (!isNaN(v)) setCurrentPage(Math.min(numPages, Math.max(1, v)))
                  }}
                  className="w-10 h-7 text-center rounded-lg border border-violet-200 bg-white text-sm text-violet-700 font-bold focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
                <span className="text-violet-400">/ {numPages}</span>
              </div>
              <button
                onClick={handleNext}
                disabled={currentPage >= numPages || loading}
                className="flex items-center justify-center w-8 h-8 rounded-lg text-violet-500 hover:bg-violet-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Zoom controls */}
            <div className="flex items-center gap-1.5 bg-violet-50/80 rounded-xl px-2 py-1 border border-violet-100">
              <button
                onClick={handleZoomOut}
                disabled={scale <= MIN_SCALE || loading}
                className="flex items-center justify-center w-6 h-6 rounded-lg text-violet-500 hover:bg-violet-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
                title="缩小"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold text-violet-600 min-w-[44px] text-center tabular-nums">
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={handleZoomIn}
                disabled={scale >= MAX_SCALE || loading}
                className="flex items-center justify-center w-6 h-6 rounded-lg text-violet-500 hover:bg-violet-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
                title="放大"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <div className="w-px h-4 bg-violet-200 mx-0.5" />
              <button
                onClick={handleFitToWidth}
                disabled={loading}
                className="flex items-center justify-center w-6 h-6 rounded-lg text-violet-500 hover:bg-violet-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
                title="适应宽度"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </DialogHeader>

        {/* PDF Viewer — scrollable area */}
        <div
          ref={containerRef}
          className={cn(
            "w-full flex-1 min-h-0 bg-gradient-to-b from-slate-100 to-slate-200",
            "scrollbar-thin scrollbar-thumb-violet-300 scrollbar-track-slate-200",
            isZoomedIn ? "overflow-auto" : "overflow-y-auto overflow-x-hidden"
          )}
        >
          <div
            className={cn(
              "py-6 px-6",
              isZoomedIn ? "inline-block min-w-full" : "flex justify-center"
            )}
          >
            {error ? (
              <div className="flex flex-col items-center justify-center gap-3 text-red-400 py-16">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-red-50 border border-red-100">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                </div>
                <p className="text-sm font-medium">{error}</p>
              </div>
            ) : src ? (
              <Document
                file={src}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                  <div className="flex flex-col items-center justify-center gap-4 text-violet-500 py-16">
                    <div className="relative">
                      <div className="absolute inset-0 rounded-full bg-violet-300/30 blur-xl animate-pulse-slow" />
                      <Loader2 className="relative w-10 h-10 animate-spin text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">正在加载 PDF...</p>
                  </div>
                }
                className={cn(
                  "shadow-2xl rounded-xl ring-1 ring-black/5",
                  isZoomedIn ? "" : "max-w-full"
                )}
              >
                <Page
                  pageNumber={currentPage}
                  scale={scale}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  loading={null}
                  className="flex justify-center"
                  inputRef={pageRef}
                />
              </Document>
            ) : (
              <div className="flex flex-col items-center justify-center gap-4 text-violet-400 py-16">
                <p className="text-sm text-muted-foreground">无法加载文件</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
