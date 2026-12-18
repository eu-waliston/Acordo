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
      <path d="M105 61.5C105 44.4 117.1 32 133.2 32C149.3 32 161.4 44.4 161.4 61.5C161.4 78.6 149.3 91 133.2 91C117.1 91 105 78.6 105 61.5ZM119.8 61.5C119.8 71.1 125 77.4 133.2 77.4C141.4 77.4 146.6 71.1 146.6 61.5C146.6 51.9 141.4 45.6 133.2 45.6C125 45.6 119.8 51.9 119.8 61.5Z" fill="currentColor" transform="translate(0 -14)"/>
      <text x="174" y="61" fill="currentColor" fontFamily="Inter, Arial, sans-serif" fontSize="48" fontWeight="700" letterSpacing="-2">acordo</text>
      <text x="107" y="84" fill="currentColor" opacity=".68" fontFamily="Inter, Arial, sans-serif" fontSize="10" fontWeight="600" letterSpacing="1.6">CONFLITOS RESOLVIDOS</text>
    </svg>
  )
}
