import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

export async function GET(request: Request) {
  // Logs para verificar as variáveis de ambiente
  console.log("EMAIL_USER:", process.env.EMAIL_USER ? "Configurado" : "Não configurado")
  console.log("EMAIL_PASSWORD:", process.env.EMAIL_PASSWORD ? "Configurado" : "Não configurado")

  try {
    // Criar um transporte de teste
    const testAccount = await nodemailer.createTestAccount()
    console.log("Conta de teste criada:", testAccount.user)

    // Configurar o transporte com a conta de teste do Ethereal
    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    })

    // Enviar um email de teste
    const info = await transporter.sendMail({
      from: `"ConciliaBets Test" <${testAccount.user}>`,
      to: "conciliabets@gmail.com",
      subject: "Email de Teste",
      text: "Este é um email de teste para verificar a configuração do Nodemailer.",
      html: "<b>Este é um email de teste para verificar a configuração do Nodemailer.</b>",
    })

    console.log("Mensagem enviada: %s", info.messageId)
    console.log("URL de visualização: %s", nodemailer.getTestMessageUrl(info))

    return NextResponse.json({
      success: true,
      message: "Email de teste enviado com sucesso",
      messageId: info.messageId,
      previewUrl: nodemailer.getTestMessageUrl(info),
    })
  } catch (error) {
    console.error("Erro ao enviar email de teste:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Falha ao enviar email de teste",
        error: error instanceof Error ? error.message : "Erro desconhecido",
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
