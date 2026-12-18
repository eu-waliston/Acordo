export function BrandLogo({ className = "", width = 240, height = 72 }: { className?: string; width?: number; height?: number }) {
  return (
    <svg
      role="img"
      aria-label="Acordo"
      width={width}
      height={height}
      viewBox="0 0 360 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect x="4" y="8" width="80" height="80" rx="24" fill="#075B63" />
      <path d="M24 49.5L39.5 65L65 35" stroke="#F5C76A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />

      <text x="105" y="61" fill="currentColor" fontFamily="Inter, Arial, sans-serif" fontSize="48" fontWeight="700" letterSpacing="-2">acordo</text>
      <text x="107" y="84" fill="currentColor" opacity=".68" fontFamily="Inter, Arial, sans-serif" fontSize="10" fontWeight="600" letterSpacing="1.6">CONFLITOS RESOLVIDOS</text>
    </svg>
  )
}
