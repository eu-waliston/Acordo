"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface UploadAnimationProps {
  isUploading: boolean
  isComplete: boolean
  fileName: string
  progress: number
}

export function UploadAnimation({ isUploading, isComplete, fileName, progress }: UploadAnimationProps) {
  const [showComplete, setShowComplete] = useState(false)

  useEffect(() => {
    if (isComplete) {
      setShowComplete(true)
      const timer = setTimeout(() => {
        setShowComplete(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [isComplete])

  if (!isUploading && !showComplete) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 border border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out">
      <div className="flex items-center mb-2">
        {isComplete ? (
          <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
        ) : (
          <Loader2 className="h-5 w-5 animate-spin mr-2" />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{isComplete ? "Upload concluído" : "Enviando arquivo"}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{fileName}</p>
        </div>
      </div>
      {!isComplete && (
        <>
          <Progress value={progress} className="h-2 mb-1" />
          <p className="text-xs text-right text-gray-500 dark:text-gray-400">{progress.toFixed(0)}%</p>
        </>
      )}
    </div>
  )
}
