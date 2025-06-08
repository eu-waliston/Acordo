"use client"

import { useState, useEffect } from "react"
import { LgpdConsentModal } from "@/components/lgpd-consent-modal"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface LgpdConsentProps {
  onConsentChange: (hasConsent: boolean) => void
  initialConsent?: boolean
}

export function LgpdConsent({ onConsentChange, initialConsent = false }: LgpdConsentProps) {
  const [showModal, setShowModal] = useState(false)
  const [hasConsent, setHasConsent] = useState(initialConsent)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    // Verificar se o usuário já deu consentimento anteriormente
    const storedConsent = localStorage.getItem("lgpd_consent")
    if (storedConsent === "true") {
      setHasConsent(true)
      onConsentChange(true)
    } else if (!initialConsent) {
      // Se não tiver consentimento armazenado e não for fornecido inicialmente, mostrar o modal
      setShowModal(true)
    }
  }, [initialConsent, onConsentChange])

  const handleAccept = () => {
    setHasConsent(true)
    localStorage.setItem("lgpd_consent", "true")
    onConsentChange(true)
    setShowModal(false)
    toast({
      title: "Consentimento registrado",
      description: "Obrigado por aceitar nossa política de privacidade.",
    })
  }

  const handleDecline = () => {
    setHasConsent(false)
    localStorage.removeItem("lgpd_consent")
    onConsentChange(false)
    setShowModal(false)
    toast({
      title: "Consentimento recusado",
      description: "Você não poderá criar uma conta sem aceitar nossa política de privacidade.",
      variant: "destructive",
    })
    // Redirecionar para a página inicial após recusar
    router.push("/")
  }

  return (
    <>
      <LgpdConsentModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onAccept={handleAccept}
        onDecline={handleDecline}
      />
    </>
  )
}
