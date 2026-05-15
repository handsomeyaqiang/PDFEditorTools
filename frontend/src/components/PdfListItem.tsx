import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Trash2, Eye, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PdfFile } from '@/types'

interface PdfListItemProps {
  file: PdfFile
  index: number
  onDelete: (fileId: string) => void
  onPreview: (file: PdfFile) => void
  disabled?: boolean
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function PdfListItem({
  file,
  index,
  onDelete,
  onPreview,
  disabled,
}: PdfListItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: file.file_id, disabled })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group flex items-center gap-3 rounded-xl border bg-white p-3.5 shadow-sm transition-all duration-200',
        isDragging
          ? 'z-50 border-primary/40 bg-gradient-to-r from-violet-50 to-purple-50 shadow-violet scale-[1.02] rotate-1 opacity-90'
          : 'border-violet-100/80 hover:border-violet-300/60 hover:shadow-violet-sm hover:bg-gradient-to-r hover:from-white hover:to-violet-50/30',
        disabled && 'opacity-50 pointer-events-none'
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className={cn(
          'flex items-center justify-center w-7 h-7 rounded-lg text-violet-300',
          'hover:bg-violet-100 hover:text-violet-500',
          'active:cursor-grabbing active:bg-violet-200',
          'transition-colors duration-200 cursor-grab touch-none shrink-0'
        )}
        disabled={disabled}
        title="拖拽调整顺序"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Index badge */}
      <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-white text-xs font-bold shrink-0 shadow-sm">
        {index + 1}
      </div>

      {/* File icon */}
      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-red-100 to-orange-50 text-red-400 shrink-0 border border-red-100/60">
        <FileText className="w-5 h-5" />
      </div>

      {/* File info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate leading-snug" title={file.filename}>
          {file.filename}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-violet-100/80 text-violet-600 text-xs font-medium border border-violet-200/60">
            {file.page_count} 页
          </span>
          <span className="text-xs text-muted-foreground">
            {formatFileSize(file.size)}
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        {/* Preview button */}
        <button
          onClick={() => onPreview(file)}
          disabled={disabled}
          className={cn(
            'flex items-center justify-center w-8 h-8 rounded-lg',
            'text-violet-400 hover:text-primary hover:bg-primary/10',
            'transition-all duration-200 cursor-pointer hover:scale-110'
          )}
          title="预览"
        >
          <Eye className="w-4 h-4" />
        </button>

        {/* Delete button */}
        <button
          onClick={() => onDelete(file.file_id)}
          disabled={disabled}
          className={cn(
            'flex items-center justify-center w-8 h-8 rounded-lg',
            'text-violet-300 hover:text-red-500 hover:bg-red-50',
            'transition-all duration-200 cursor-pointer hover:scale-110'
          )}
          title="删除"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
