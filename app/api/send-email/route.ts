import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

export async function POST(request: Request) {
  // Logs para verificar as variáveis de ambiente
  console.log("EMAIL_USER:", process.env.EMAIL_USER ? "Configurado" : "Não configurado")
  console.log(
    "EMAIL_PASSWORD:",
    process.env.EMAIL_PASSWORD
      ? "Configurado (comprimento: " + process.env.EMAIL_PASSWORD?.length + ")"
      : "Não configurado",
  )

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

    // Verificar se as variáveis de ambiente estão configuradas
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.error("Variáveis de ambiente EMAIL_USER ou EMAIL_PASSWORD não configuradas")
      return NextResponse.json(
        { success: false, message: "Configuração de email incompleta. Contate o administrador." },
        { status: 500 },
      )
    }

    let transporter
    let info

    try {
      // Tentar usar o Gmail
      console.log("Tentando configurar transporte com Gmail...")
      transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
        debug: true, // Ativar logs de debug
        logger: true, // Ativar logger
      })

      console.log("Verificando conexão com o servidor SMTP...")
      await transporter.verify()
      console.log("Conexão com o servidor SMTP verificada com sucesso")

      // Configurar as opções do email
      const mailOptions = {
        from: `"ConciliaBets" <${process.env.EMAIL_USER}>`,
        to: "conciliabets@gmail.com",
        subject,
        html,
      }

      console.log("Enviando email...")
      info = await transporter.sendMail(mailOptions)
      console.log("Email enviado com sucesso:", info.messageId)
    } catch (gmailError) {
      console.error("Erro ao usar Gmail:", gmailError)

      // Se falhar com Gmail, tentar usar Ethereal (para testes)
      console.log("Tentando usar conta de teste Ethereal...")
      const testAccount = await nodemailer.createTestAccount()

      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      })

      // Configurar as opções do email
      const mailOptions = {
        from: `"ConciliaBets Test" <${testAccount.user}>`,
        to: "conciliabets@gmail.com",
        subject,
        html,
      }

      info = await transporter.sendMail(mailOptions)
      console.log("Email de teste enviado com sucesso:", info.messageId)
      console.log("URL de visualização:", nodemailer.getTestMessageUrl(info))

      // Retornar resposta com aviso
      return NextResponse.json({
        success: true,
        warning: "Usado servidor de teste Ethereal em vez do Gmail",
        message: "Email enviado com sucesso (modo de teste)",
        messageId: info.messageId,
        previewUrl: nodemailer.getTestMessageUrl(info),
      })
    }

    // Retornar resposta de sucesso com informações adicionais
    return NextResponse.json({
      success: true,
      message: "Email enviado com sucesso",
      messageId: info.messageId,
    })
  } catch (error) {
    console.error("Erro ao enviar email:", error)

    // Garantir que sempre retornamos um JSON válido, mesmo em caso de erro
    return NextResponse.json(
      {
        success: false,
        message: "Falha ao enviar email",
        error: error instanceof Error ? error.message : "Erro desconhecido",
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
