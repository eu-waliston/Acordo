"use client"

import { useState } from "react"
import Image from "next/image"

interface FallbackImageProps {
  src: string
  fallbackSrc: string
  alt: string
  className?: string
  width: number
  height: number
}

export function FallbackImage({ src, fallbackSrc, alt, className = "", width, height }: FallbackImageProps) {
  const [imgSrc, setImgSrc] = useState(src)
  const [isLoading, setIsLoading] = useState(true)

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={imgSrc || "/placeholder.svg"}
        alt={alt}
        width={width}
        height={height}
        className={`
          transition-all duration-500 ease-in-out
          ${isLoading ? "scale-105 blur-sm" : "scale-100 blur-0"}
        `}
        onError={() => setImgSrc(fallbackSrc)}
        onLoadingComplete={() => setIsLoading(false)}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
      {isLoading && <div className="absolute inset-0 bg-gray-200 animate-pulse" />}
    </div>
  )
}
