import { NextResponse } from "next/server"

// Esta é uma versão simplificada da API de email para testes
// que sempre retorna sucesso sem tentar enviar email de verdade
export async function POST(request: Request) {
  try {
    // Extrair os dados do corpo da requisição
    const body = await request.json()

    // Simular um atraso de rede (500ms)
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Registrar os dados no console para debug
    console.log("Email mock recebido:", {
      subject: body.subject,
      contentLength: body.html?.length || 0,
    })

    // Retornar uma resposta de sucesso
    return NextResponse.json({
      success: true,
      message: "Email simulado com sucesso (ambiente de teste)",
      mockId: `mock_${Date.now()}`,
    })
  } catch (error) {
    console.error("Erro na API mock de email:", error)

    // Garantir que sempre retornamos um JSON válido
    return NextResponse.json(
      {
        success: false,
        message: "Erro na API mock de email",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    )
  }
}
