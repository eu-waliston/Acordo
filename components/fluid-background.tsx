"use client"

import { useEffect, useRef } from "react"

export function FluidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Configurar o canvas para ocupar toda a tela
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Cores baseadas na identidade visual
    const colors = [
      { r: 0, g: 113, b: 122, a: 0.05 }, // teal
      { r: 0, g: 86, b: 112, a: 0.05 }, // blue
      { r: 93, g: 209, b: 70, a: 0.05 }, // green
      { r: 255, g: 193, b: 7, a: 0.03 }, // gold
    ]

    // Criar bolhas fluidas
    const bubbles = Array.from({ length: 15 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 150 + 50,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: Math.random() * 0.5 - 0.25,
      vy: Math.random() * 0.5 - 0.25,
    }))

    // Animação
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Desenhar bolhas
      bubbles.forEach((bubble) => {
        ctx.beginPath()
        ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${bubble.color.r}, ${bubble.color.g}, ${bubble.color.b}, ${bubble.color.a})`
        ctx.fill()

        // Mover bolhas
        bubble.x += bubble.vx
        bubble.y += bubble.vy

        // Rebater nas bordas
        if (bubble.x < -bubble.radius) bubble.x = canvas.width + bubble.radius
        if (bubble.x > canvas.width + bubble.radius) bubble.x = -bubble.radius
        if (bubble.y < -bubble.radius) bubble.y = canvas.height + bubble.radius
        if (bubble.y > canvas.height + bubble.radius) bubble.y = -bubble.radius
      })

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full -z-10 opacity-70"
      style={{ pointerEvents: "none" }}
    />
  )
}
