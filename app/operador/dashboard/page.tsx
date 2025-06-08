"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Loader2, LogOut, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface Reclamacao {
  id: string
  numeroAutos: string
  orgao: string
  reclamante: string
  valorAutorizado: number
  status: "Em andamento" | "Resolvido" | "Sem acordo"
  historico?: string
}

export default function OperadorDashboardPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [username, setUsername] = useState<string>("")

  const [reclamacoes, setReclamacoes] = useState<Reclamacao[]>([
    {
      id: "1",
      numeroAutos: "#20255",
      orgao: "TJ-BA",
      reclamante: "Maria Oliveira",
      valorAutorizado: 15000,
      status: "Em andamento",
    },
    {
      id: "2",
      numeroAutos: "#20483",
      orgao: "Procon-SP",
      reclamante: "João Santos",
      valorAutorizado: 2500,
      status: "Resolvido",
    },
    {
      id: "3",
      numeroAutos: "#19832",
      orgao: "TJ-MG",
      reclamante: "Ana Pereira",
      valorAutorizado: 8000,
      status: "Sem acordo",
    },
    {
      id: "4",
      numeroAutos: "#20571",
      orgao: "Senacon",
      reclamante: "Carlos Lima",
      valorAutorizado: 3500,
      status: "Resolvido",
    },
  ])

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingReclamacao, setEditingReclamacao] = useState<Reclamacao | null>(null)
  const [novoValor, setNovoValor] = useState<number>(0)

  useEffect(() => {
    const operadorLoggedIn = localStorage.getItem("operadorLoggedIn")
    const storedUsername = localStorage.getItem("operadorUsername")

    if (!operadorLoggedIn || operadorLoggedIn !== "true") {
      router.push("/operador/login")
    } else {
      if (storedUsername) {
        setUsername(storedUsername)
      }

      // Restaurar valores autorizados do localStorage
      setReclamacoes((prev) =>
        prev.map((r) => {
          const salvo = localStorage.getItem(`valorAutorizado-${r.id}`)
          return salvo ? { ...r, valorAutorizado: Number(salvo) } : r
        })
      )

      setIsLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("operadorLoggedIn")
    localStorage.removeItem("operadorUsername")
    localStorage.removeItem("operadorLoginTime")
    router.push("/operador/login")
  }

  const getStatusClass = (status: string) => {
    switch (status) {
      case "Em andamento":
        return "bg-amber-100 text-amber-800 px-3 py-1 rounded-full"
      case "Resolvido":
        return "bg-green-100 text-green-800 px-3 py-1 rounded-full"
      case "Sem acordo":
        return "bg-amber-100 text-amber-800 px-3 py-1 rounded-full"
      default:
        return "bg-gray-100 text-gray-800 px-3 py-1 rounded-full"
    }
  }

  // Abrir modal para editar valor
  const abrirModalEditar = (reclamacao: Reclamacao) => {
    setEditingReclamacao(reclamacao)
    setNovoValor(reclamacao.valorAutorizado)
    setModalOpen(true)
  }

  // Salvar valor editado
  const salvarValor = () => {
    if (!editingReclamacao) return

    const valorValidado = novoValor >= 0 ? novoValor : 0

    setReclamacoes((prev) =>
      prev.map((r) =>
        r.id === editingReclamacao.id ? { ...r, valorAutorizado: valorValidado } : r
      )
    )

    localStorage.setItem(`valorAutorizado-${editingReclamacao.id}`, String(valorValidado))

    setModalOpen(false)
    setEditingReclamacao(null)
  }

  // Cancelar edição
  const cancelarEdicao = () => {
    setModalOpen(false)
    setEditingReclamacao(null)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Link href="/">
              <div className="flex items-center">
                <Image
                  src="/images/conciliabets-logo.png"
                  alt="ConciliaBets Logo"
                  width={120}
                  height={40}
                  className="h-auto"
                />
              </div>
            </Link>
            <div className="ml-4 border-l pl-4">
              <h2 className="text-lg font-medium">Painel do Operador</h2>
              <p className="text-sm text-muted-foreground">{username}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold">DASHBOARD DO OPERADOR</h1>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700">
                  <th className="px-6 py-4 text-left font-medium text-gray-500 dark:text-gray-300 tracking-wider border-b border-r">
                    Número dos autos ou reclamação
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 dark:text-gray-300 tracking-wider border-b border-r">
                    Nome do reclamante
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 dark:text-gray-300 tracking-wider border-b border-r">
                    Valor autorizado de acordo
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 dark:text-gray-300 tracking-wider border-b border-r">
                    Status atual
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 dark:text-gray-300 tracking-wider border-b">
                    Histórico
                  </th>
                </tr>
              </thead>
              <tbody>
                {reclamacoes.map((reclamacao) => (
                  <tr key={reclamacao.id} className="border-b">
                    <td className="px-6 py-4 whitespace-nowrap border-r">
                      <div className="font-medium">{reclamacao.numeroAutos}</div>
                      <div className="text-sm text-gray-500">{reclamacao.orgao}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap border-r">{reclamacao.reclamante}</td>
                    <td className="px-6 py-4 whitespace-nowrap border-r">
                      <button
                        onClick={() => abrirModalEditar(reclamacao)}
                        className="text-blue-600 hover:underline"
                        title="Clique para editar"
                      >
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(reclamacao.valorAutorizado)}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap border-r">
                      <span className={getStatusClass(reclamacao.status)}>{reclamacao.status}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{reclamacao.historico || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-80 relative">
            <button
              onClick={cancelarEdicao}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              aria-label="Fechar"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-semibold mb-4">Editar Valor Autorizado</h2>
            <p className="mb-2 font-medium">
              {editingReclamacao?.numeroAutos} - {editingReclamacao?.reclamante}
            </p>
            <input
              type="number"
              className="w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-right"
              value={novoValor}
              onChange={(e) => setNovoValor(Number(e.target.value))}
              min={0}
              autoFocus
            />
            <div className="mt-4 flex justify-end space-x-3">
              <button
                onClick={cancelarEdicao}
                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={salvarValor}
                className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
