import React, { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { FileText, ArrowUp, ArrowDown, Layers, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { PdfFile } from '@/types'
import PdfListItem from './PdfListItem'

interface PdfListProps {
  files: PdfFile[]
  onReorder: (newFiles: PdfFile[]) => void
  onDelete: (fileId: string) => void
  onPreview: (file: PdfFile) => void
  disabled?: boolean
}

export default function PdfList({
  files,
  onReorder,
  onDelete,
  onPreview,
  disabled,
}: PdfListProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = files.findIndex((f) => f.file_id === active.id)
      const newIndex = files.findIndex((f) => f.file_id === over.id)
      const newFiles = arrayMove(files, oldIndex, newIndex)
      onReorder(newFiles)
    }
  }

  const handleMoveUp = (index: number) => {
    if (index === 0) return
    const newFiles = arrayMove(files, index, index - 1)
    onReorder(newFiles)
  }

  const handleMoveDown = (index: number) => {
    if (index === files.length - 1) return
    const newFiles = arrayMove(files, index, index + 1)
    onReorder(newFiles)
  }

  if (files.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between px-1 mb-1">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 shadow-sm">
            <Layers className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-violet-900">
              {files.length} 个文件
            </span>
            <span className="text-violet-300">·</span>
            <span className="text-muted-foreground">
              共 <span className="font-semibold text-violet-600">{files.reduce((sum, f) => sum + f.page_count, 0)}</span> 页
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground/60 bg-violet-50 px-2 py-1 rounded-full border border-violet-100/60">
          <GripVertical className="w-3 h-3" />
          拖拽排序
        </span>
      </div>

      {/* DnD sortable list */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={files.map((f) => f.file_id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2">
            {files.map((file, index) => (
              <div
                key={file.file_id}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <PdfListItem
                  file={file}
                  index={index}
                  onDelete={onDelete}
                  onPreview={onPreview}
                  disabled={disabled}
                />
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
