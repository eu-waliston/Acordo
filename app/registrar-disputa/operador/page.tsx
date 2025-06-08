import { OperadorForm } from "@/components/operador-form"

export const metadata = {
  title: "Solicitação de Operador | ConciliaBets",
  description: "Registre sua solicitação como operador de apostas.",
}

export default function RegisterOperadorPage() {
  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold text-center mb-8">Área do Operador</h1>
      <p className="text-center text-muted-foreground mb-8">Preencha o formulário abaixo com seus dados.</p>
      <OperadorForm />
    </div>
  )
}
