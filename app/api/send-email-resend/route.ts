import { NextResponse } from "next/server"
import { Resend } from "resend"

// Inicializar o Resend com a chave API
// Você precisará criar uma conta em https://resend.com e obter uma chave API
const resend = new Resend(process.env.RESEND_API_KEY || "test_api_key")

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { subject, html } = body

    console.log("Recebida solicitação para enviar email com assunto:", subject)

    // Verificar se os campos necessários estão presentes
    if (!subject || !html) {
      console.error("Campos obrigatórios ausentes")
      return NextResponse.json(
        { success: false, message: "Campos obrigatórios ausentes: subject e html são necessários" },
        { status: 400 },
      )
    }

    // Verificar se a chave API do Resend está configurada
    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === "test_api_key") {
      console.warn("Chave API do Resend não configurada ou usando chave de teste")
    }

    // Enviar o email usando o Resend
    const { data, error } = await resend.emails.send({
      from: "ConciliaBets <onboarding@resend.dev>", // Você pode personalizar isso depois
      to: ["conciliabets@gmail.com"],
      subject: subject,
      html: html,
    })

    if (error) {
      console.error("Erro ao enviar email com Resend:", error)
      throw new Error(error.message)
    }

    console.log("Email enviado com sucesso via Resend:", data)

    // Retornar resposta de sucesso
    return NextResponse.json({
      success: true,
      message: "Email enviado com sucesso via Resend",
      id: data?.id,
    })
  } catch (error) {
    console.error("Erro ao enviar email:", error)

    // Garantir que sempre retornamos um JSON válido, mesmo em caso de erro
    return NextResponse.json(
      {
        success: false,
        message: "Falha ao enviar email",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    )
  }
}
