import React from 'react'
import { Layers, Download, Eye, Loader2, CheckCircle2, X, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type { MergeResult } from '@/types'

interface MergePanelProps {
  fileCount: number
  totalPages: number
  merging: boolean
  progress: number
  result: MergeResult | null
  onMerge: () => void
  onPreview: () => void
  onDownload: () => void
  onClearResult: () => void
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function MergePanel({
  fileCount,
  totalPages,
  merging,
  progress,
  result,
  onMerge,
  onPreview,
  onDownload,
  onClearResult,
}: MergePanelProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Merge button */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMerge}
          disabled={merging || fileCount < 2}
          className={cn(
            'flex-1 flex items-center justify-center gap-2.5 h-12 rounded-xl text-base font-bold transition-all duration-300 relative overflow-hidden',
            merging
              ? 'bg-violet-400 text-white cursor-not-allowed'
              : fileCount < 2
              ? 'bg-violet-200 text-violet-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-violet hover:-translate-y-0.5 hover:shadow-violet-lg active:translate-y-0 active:shadow-violet'
          )}
        >
          {/* Shimmer effect on idle state */}
          {!merging && fileCount >= 2 && (
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-shimmer" />
          )}
          {merging ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              正在合并中...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              合并 {fileCount} 个 PDF 文件
            </>
          )}
        </button>

        {result && !merging && (
          <button
            onClick={onClearResult}
            className="flex items-center justify-center w-11 h-11 rounded-xl border border-violet-200 text-violet-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all duration-200 hover:scale-105 shrink-0"
            title="清除结果"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Merge tip */}
      {!merging && !result && fileCount < 2 && (
        <div className="flex items-center justify-center gap-2 py-2">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-violet-100" />
          <p className="text-xs text-muted-foreground/60 px-2">
            还需上传 {2 - fileCount} 个 PDF 文件才能合并
          </p>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-violet-100" />
        </div>
      )}

      {/* Progress bar */}
      {merging && (
        <div className="flex flex-col gap-2.5 animate-fade-in">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin text-primary" />
              正在处理 PDF...
            </span>
            <span className="text-xs font-bold text-primary tabular-nums">{Math.round(progress)}%</span>
          </div>
          <div className="relative">
            <Progress value={progress} className="h-2.5 bg-violet-100" />
            {/* Animated glow effect */}
            <div
              className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-violet-400/50 to-transparent blur-sm transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Success result */}
      {result && !merging && (
        <div className="rounded-2xl border border-violet-200/60 bg-gradient-to-br from-violet-50/80 via-white to-purple-50/50 p-5 flex flex-col gap-4 animate-slide-up shadow-violet-sm">
          {/* Success header */}
          <div className="flex items-center gap-3">
            {/* Animated checkmark */}
            <div className="relative flex-shrink-0">
              <div className="absolute inset-0 rounded-xl bg-emerald-300/30 blur-md animate-pulse-slow" />
              <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 shadow-sm">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-violet-900">合并成功 🎉</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-100/80 text-violet-600 text-xs font-medium border border-violet-200/60">
                  <Layers className="w-2.5 h-2.5" />
                  {result.page_count} 页
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-100/80 text-violet-600 text-xs font-medium border border-violet-200/60">
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                  {formatFileSize(result.size)}
                </span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-violet-200/60 to-transparent" />

          {/* Action buttons */}
          <div className="flex gap-2.5">
            <button
              onClick={onPreview}
              className="flex-1 flex items-center justify-center gap-2 h-10 rounded-xl border border-violet-300/60 bg-white text-violet-600 text-sm font-semibold hover:bg-violet-50 hover:border-violet-400 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
            >
              <Eye className="w-4 h-4" />
              预览
            </button>
            <button
              onClick={onDownload}
              className="flex-1 flex items-center justify-center gap-2 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-bold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 active:translate-y-0"
            >
              <Download className="w-4 h-4" />
              下载文件
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
