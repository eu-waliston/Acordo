import { ReclamacaoForm } from "@/components/reclamacao-form"

export const metadata = {
  title: "Registrar Reclamação - Apostador | ConciliaBets",
  description: "Registre sua reclamação com uma casa de apostas e encontre uma solução justa.",
}

export default function RegisterDisputeBettorPage() {
  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold text-center mb-8">Registrar Reclamação como Apostador</h1>
      <p className="text-center text-muted-foreground mb-8">
        Preencha o formulário abaixo com os detalhes da sua reclamação.
      </p>
      <ReclamacaoForm userType="apostador" />
    </div>
  )
}
