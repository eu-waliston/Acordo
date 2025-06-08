"use client"

import { useState, useEffect } from "react"
import { Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LgpdConsentModal } from "@/components/lgpd-consent-modal"

export function LgpdBanner() {
  const [showBanner, setShowBanner] = useState(false)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    // Verificar se o usuário já deu consentimento
    const storedConsent = localStorage.getItem("lgpd_consent")
    if (storedConsent !== "true") {
      // Se não tiver consentimento armazenado, mostrar o banner após um pequeno delay
      const timer = setTimeout(() => {
        setShowBanner(true)
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem("lgpd_consent", "true")
    setShowBanner(false)
  }

  const handleMoreInfo = () => {
    setShowModal(true)
  }

  const handleModalAccept = () => {
    localStorage.setItem("lgpd_consent", "true")
    setShowBanner(false)
    setShowModal(false)
  }

  const handleModalDecline = () => {
    setShowModal(false)
    // Mantém o banner visível se o usuário recusar no modal
  }

  if (!showBanner) {
    return null
  }

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 shadow-lg z-50">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-600" />
            <p className="text-sm">
              Utilizamos cookies e tecnologias semelhantes para melhorar sua experiência em nossa plataforma. Ao
              continuar navegando, você concorda com nossa Política de Privacidade.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleMoreInfo}>
              Mais Informações
            </Button>
            <Button size="sm" onClick={handleAccept} className="bg-green-600 hover:bg-green-700">
              Aceitar
            </Button>
          </div>
        </div>
      </div>

      <LgpdConsentModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onAccept={handleModalAccept}
        onDecline={handleModalDecline}
      />
    </>
  )
}
