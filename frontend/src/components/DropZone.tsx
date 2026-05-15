import React, { useCallback, useState, useRef } from 'react'
import { Upload, FileText, Loader2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UploadResponse } from '@/types'

interface DropZoneProps {
  onUpload: (files: File[]) => Promise<UploadResponse[]>
  disabled?: boolean
  className?: string
}

interface UploadError {
  filename: string
  message: string
}

export default function DropZone({ onUpload, disabled, className }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [errors, setErrors] = useState<UploadError[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const validateFiles = useCallback((files: FileList | File[]): File[] => {
    const validFiles: File[] = []
    const newErrors: UploadError[] = []
    const rawFiles = Array.from(files)

    for (const file of rawFiles) {
      if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
        newErrors.push({ filename: file.name, message: '仅支持 PDF 文件' })
      } else {
        validFiles.push(file)
      }
    }

    setErrors(newErrors)
    if (newErrors.length > 0) {
      setTimeout(() => setErrors([]), 3000)
    }

    return validFiles
  }, [])

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    if (disabled || isUploading) return

    const validFiles = validateFiles(files)
    if (validFiles.length === 0) return

    setIsUploading(true)
    try {
      await onUpload(validFiles)
    } finally {
      setIsUploading(false)
    }
  }, [disabled, isUploading, onUpload, validateFiles])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) {
      setIsDragging(true)
    }
  }, [disabled])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const { files } = e.dataTransfer
    if (files.length > 0) {
      handleFiles(files)
    }
  }, [handleFiles])

  const handleClick = useCallback(() => {
    if (!disabled && !isUploading) {
      inputRef.current?.click()
    }
  }, [disabled, isUploading])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = e.target
    if (files && files.length > 0) {
      handleFiles(files)
    }
    e.target.value = ''
  }, [handleFiles])

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-300 select-none min-h-[200px] overflow-hidden',
        isDragging
          ? 'border-primary bg-gradient-to-br from-violet-50 to-purple-50 scale-[1.01] shadow-violet shadow-violet-200/60'
          : 'border-violet-200/80 bg-gradient-to-br from-white to-violet-50/30 hover:border-violet-400 hover:bg-gradient-to-br hover:from-violet-50/60 hover:to-purple-50/30 hover:shadow-violet-sm',
        (disabled || isUploading) && 'opacity-60 cursor-not-allowed pointer-events-none',
        className
      )}
    >
      {/* Background pattern when dragging */}
      {isDragging && (
        <div className="absolute inset-0 bg-gradient-to-br from-violet-100/40 to-purple-100/30 animate-fade-in" />
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        className="hidden"
        onChange={handleInputChange}
        disabled={disabled || isUploading}
      />

      {isUploading ? (
        <div className="relative flex flex-col items-center gap-4 text-primary py-4">
          <div className="relative">
            <div className="absolute inset-0 rounded-2xl bg-violet-300/30 blur-xl animate-pulse-slow" />
            <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-violet-700">正在上传文件...</p>
            <p className="text-xs text-muted-foreground mt-1">请稍候</p>
          </div>
        </div>
      ) : (
        <div className="relative flex flex-col items-center gap-4 py-4">
          {/* Icon */}
          <div
            className={cn(
              'relative flex items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300',
              isDragging
                ? 'bg-gradient-to-br from-violet-500 to-purple-600 scale-110 shadow-violet'
                : 'bg-gradient-to-br from-violet-100 to-purple-100 group-hover:scale-105'
            )}
          >
            {isDragging && (
              <div className="absolute inset-0 rounded-2xl bg-violet-400/30 blur-md animate-pulse-slow" />
            )}
            {isDragging ? (
              <FileText className="relative w-8 h-8 text-white" />
            ) : (
              <Upload className="relative w-8 h-8 text-violet-500" />
            )}
          </div>

          {/* Text */}
          <div className="text-center px-4">
            <p className={cn(
              'text-base font-bold mb-1.5 transition-colors duration-200',
              isDragging ? 'text-primary' : 'text-violet-900'
            )}>
              {isDragging ? '松开即可上传 PDF' : '点击选择或拖拽 PDF 文件'}
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              支持多文件同时上传 &nbsp;·&nbsp; 仅限 PDF 格式
            </p>

            {/* Upload hint pills */}
            {!isDragging && (
              <div className="flex items-center justify-center gap-2 mt-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-100/80 text-violet-500 text-xs border border-violet-200/60">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
                  </svg>
                  多文件批量
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-100/80 text-violet-500 text-xs border border-violet-200/60">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
                  </svg>
                  拖拽上传
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Error toast */}
      {errors.length > 0 && (
        <div className="absolute -bottom-14 left-0 right-0 flex flex-col gap-1">
          {errors.map((err, i) => (
            <div
              key={i}
              className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-xs px-3 py-1.5 rounded-lg mx-4 shadow-sm"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{err.filename}: {err.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
