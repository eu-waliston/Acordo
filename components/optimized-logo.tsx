"use client"

import Image from "next/image"

interface OptimizedLogoProps {
  priority?: boolean
  width?: number
  height?: number
}

export function OptimizedLogo({ priority = false, width = 300, height = 120 }: OptimizedLogoProps) {
  return (
    <Image
      src="/images/conciliabets-logo.png"
      alt="ConciliaBets Logo"
      width={width}
      height={height}
      priority={priority}
      quality={100}
      className="transition-all duration-500 ease-in-out"
      sizes="(max-width: 768px) 80vw, (max-width: 1200px) 50vw, 33vw"
    />
  )
}
