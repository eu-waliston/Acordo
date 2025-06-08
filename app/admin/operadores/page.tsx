"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/hooks/use-toast"
import { Loader2, Plus, Trash, Edit, Save, X } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
// import LogOut from "lucide-react/dist/icons/LogOut" // Import LogOut icon
import { LogOut } from 'lucide-react'

// Tipos para os dados do operador
interface Operador {
  id: string
  username: string
  password: string
}

interface Reclamacao {
  id: string
  operadorId: string
  numeroAutos: string
  orgao: string
  reclamante: string
  valorAutorizado: number
  status: "Em andamento" | "Resolvido" | "Sem acordo"
  historico?: string
}

export default function AdminOperadoresPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [adminUsername, setAdminUsername] = useState<string>("Administrador")

  // Estados para gerenciar operadores e reclamações
  const [operadores, setOperadores] = useState<Operador[]>([{ id: "1", username: "Operador", password: "123" }])

  const [reclamacoes, setReclamacoes] = useState<Reclamacao[]>([
    {
      id: "1",
      operadorId: "1",
      numeroAutos: "#20255",
      orgao: "TJ-BA",
      reclamante: "Maria Oliveira",
      valorAutorizado: 15000,
      status: "Em andamento",
    },
    {
      id: "2",
      operadorId: "1",
      numeroAutos: "#20483",
      orgao: "Procon-SP",
      reclamante: "João Santos",
      valorAutorizado: 2500,
      status: "Resolvido",
    },
    {
      id: "3",
      operadorId: "1",
      numeroAutos: "#19832",
      orgao: "TJ-MG",
      reclamante: "Ana Pereira",
      valorAutorizado: 8000,
      status: "Sem acordo",
    },
    {
      id: "4",
      operadorId: "1",
      numeroAutos: "#20571",
      orgao: "Senacon",
      reclamante: "Carlos Lima",
      valorAutorizado: 3500,
      status: "Resolvido",
    },
  ])

  // Estados para o formulário de nova reclamação
  const [novaReclamacao, setNovaReclamacao] = useState({
    operadorId: "1",
    numeroAutos: "",
    orgao: "",
    reclamante: "",
    valorAutorizado: 0,
    status: "Em andamento" as "Em andamento" | "Resolvido" | "Sem acordo",
  })

  // Estados para o formulário de novo operador
  const [novoOperador, setNovoOperador] = useState({
    username: "",
    password: "",
  })

  // Estado para edição de reclamação
  const [editandoReclamacao, setEditandoReclamacao] = useState<string | null>(null)
  const [reclamacaoEditada, setReclamacaoEditada] = useState<Reclamacao | null>(null)

  useEffect(() => {
    // Verificar se o admin está logado
    const adminLoggedIn = localStorage.getItem("adminLoggedIn")
    const username = localStorage.getItem("adminUsername")

    if (!adminLoggedIn || adminLoggedIn !== "true") {
      router.push("/admin/login")
    } else {
      if (username) {
        setAdminUsername(username)
      }

      // Em um ambiente real, buscaríamos os dados da API aqui
      // fetchOperadores();
      // fetchReclamacoes();

      setIsLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn")
    localStorage.removeItem("adminUsername")
    localStorage.removeItem("adminLoginTime")
    router.push("/admin/login")
  }

  const handleNovaReclamacaoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setNovaReclamacao({
      ...novaReclamacao,
      [name]: name === "valorAutorizado" ? Number.parseFloat(value) || 0 : value,
    })
  }

  const handleNovoOperadorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setNovoOperador({
      ...novoOperador,
      [name]: value,
    })
  }

  const handleStatusChange = (value: string) => {
    setNovaReclamacao({
      ...novaReclamacao,
      status: value as "Em andamento" | "Resolvido" | "Sem acordo",
    })
  }

  const handleOperadorChange = (value: string) => {
    setNovaReclamacao({
      ...novaReclamacao,
      operadorId: value,
    })
  }

  const adicionarReclamacao = () => {
    if (!novaReclamacao.numeroAutos || !novaReclamacao.orgao || !novaReclamacao.reclamante) {
      toast({
        title: "Erro ao adicionar reclamação",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive",
      })
      return
    }

    const novaReclamacaoObj: Reclamacao = {
      id: Date.now().toString(),
      ...novaReclamacao,
    }

    setReclamacoes([...reclamacoes, novaReclamacaoObj])

    // Resetar o formulário
    setNovaReclamacao({
      operadorId: "1",
      numeroAutos: "",
      orgao: "",
      reclamante: "",
      valorAutorizado: 0,
      status: "Em andamento",
    })

    toast({
      title: "Reclamação adicionada",
      description: "A reclamação foi adicionada com sucesso.",
    })
  }

  const adicionarOperador = () => {
    if (!novoOperador.username || !novoOperador.password) {
      toast({
        title: "Erro ao adicionar operador",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive",
      })
      return
    }

    const novoOperadorObj: Operador = {
      id: Date.now().toString(),
      ...novoOperador,
    }

    setOperadores([...operadores, novoOperadorObj])

    // Resetar o formulário
    setNovoOperador({
      username: "",
      password: "",
    })

    toast({
      title: "Operador adicionado",
      description: "O operador foi adicionado com sucesso.",
    })
  }

  const excluirReclamacao = (id: string) => {
    setReclamacoes(reclamacoes.filter((rec) => rec.id !== id))

    toast({
      title: "Reclamação excluída",
      description: "A reclamação foi excluída com sucesso.",
    })
  }

  const excluirOperador = (id: string) => {
    // Verificar se existem reclamações associadas a este operador
    const reclamacoesOperador = reclamacoes.filter((rec) => rec.operadorId === id)

    if (reclamacoesOperador.length > 0) {
      toast({
        title: "Não é possível excluir",
        description: "Este operador possui reclamações associadas. Exclua as reclamações primeiro.",
        variant: "destructive",
      })
      return
    }

    setOperadores(operadores.filter((op) => op.id !== id))

    toast({
      title: "Operador excluído",
      description: "O operador foi excluído com sucesso.",
    })
  }

  const iniciarEdicaoReclamacao = (reclamacao: Reclamacao) => {
    setEditandoReclamacao(reclamacao.id)
    setReclamacaoEditada({ ...reclamacao })
  }

  const cancelarEdicaoReclamacao = () => {
    setEditandoReclamacao(null)
    setReclamacaoEditada(null)
  }

  const salvarEdicaoReclamacao = () => {
    if (!reclamacaoEditada) return

    setReclamacoes(reclamacoes.map((rec) => (rec.id === reclamacaoEditada.id ? reclamacaoEditada : rec)))

    setEditandoReclamacao(null)
    setReclamacaoEditada(null)

    toast({
      title: "Reclamação atualizada",
      description: "A reclamação foi atualizada com sucesso.",
    })
  }

  const handleReclamacaoEditadaChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!reclamacaoEditada) return

    const { name, value } = e.target
    setReclamacaoEditada({
      ...reclamacaoEditada,
      [name]: name === "valorAutorizado" ? Number.parseFloat(value) || 0 : value,
    })
  }

  const handleStatusEditadoChange = (value: string) => {
    if (!reclamacaoEditada) return

    setReclamacaoEditada({
      ...reclamacaoEditada,
      status: value as "Em andamento" | "Resolvido" | "Sem acordo",
    })
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <Link href="/">
              <Image
                src="/images/conciliabets-logo.png"
                alt="ConciliaBets Logo"
                width={120}
                height={40}
                className="h-auto"
              />
            </Link>
            <div className="ml-4 pl-4 border-l">
              <h1 className="text-lg font-semibold">Painel Administrativo</h1>
              <p className="text-sm text-muted-foreground">Gerenciamento de Operadores</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="mr-4 text-right">
              <p className="text-sm font-medium">{adminUsername}</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="reclamacoes" className="space-y-6">
          <TabsList>
            <TabsTrigger value="reclamacoes">Reclamações</TabsTrigger>
            <TabsTrigger value="operadores">Operadores</TabsTrigger>
          </TabsList>

          <TabsContent value="reclamacoes">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Nova Reclamação</CardTitle>
                  <CardDescription>Adicione uma nova reclamação para um operador</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="operadorId">Operador</Label>
                      <Select value={novaReclamacao.operadorId} onValueChange={handleOperadorChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um operador" />
                        </SelectTrigger>
                        <SelectContent>
                          {operadores.map((operador) => (
                            <SelectItem key={operador.id} value={operador.id}>
                              {operador.username}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="numeroAutos">Número dos Autos</Label>
                      <Input
                        id="numeroAutos"
                        name="numeroAutos"
                        placeholder="Ex: #12345"
                        value={novaReclamacao.numeroAutos}
                        onChange={handleNovaReclamacaoChange}
                      />
                    </div>
                    <div>
                      <Label htmlFor="orgao">Órgão</Label>
                      <Input
                        id="orgao"
                        name="orgao"
                        placeholder="Ex: TJ-SP"
                        value={novaReclamacao.orgao}
                        onChange={handleNovaReclamacaoChange}
                      />
                    </div>
                    <div>
                      <Label htmlFor="reclamante">Nome do Reclamante</Label>
                      <Input
                        id="reclamante"
                        name="reclamante"
                        placeholder="Nome completo"
                        value={novaReclamacao.reclamante}
                        onChange={handleNovaReclamacaoChange}
                      />
                    </div>
                    <div>
                      <Label htmlFor="valorAutorizado">Valor Autorizado (R$)</Label>
                      <Input
                        id="valorAutorizado"
                        name="valorAutorizado"
                        type="number"
                        placeholder="0,00"
                        value={novaReclamacao.valorAutorizado}
                        onChange={handleNovaReclamacaoChange}
                      />
                    </div>
                    <div>
                      <Label htmlFor="status">Status</Label>
                      <Select value={novaReclamacao.status} onValueChange={handleStatusChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Em andamento">Em andamento</SelectItem>
                          <SelectItem value="Resolvido">Resolvido</SelectItem>
                          <SelectItem value="Sem acordo">Sem acordo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button className="mt-4" onClick={adicionarReclamacao}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Reclamação
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Reclamações Cadastradas</CardTitle>
                  <CardDescription>Lista de todas as reclamações</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Operador</TableHead>
                          <TableHead>Número/Órgão</TableHead>
                          <TableHead>Reclamante</TableHead>
                          <TableHead>Valor Autorizado</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reclamacoes.map((reclamacao) => (
                          <TableRow key={reclamacao.id}>
                            {editandoReclamacao === reclamacao.id && reclamacaoEditada ? (
                              <>
                                <TableCell>
                                  {operadores.find((op) => op.id === reclamacao.operadorId)?.username}
                                </TableCell>
                                <TableCell>
                                  <div className="space-y-2">
                                    <Input
                                      name="numeroAutos"
                                      value={reclamacaoEditada.numeroAutos}
                                      onChange={handleReclamacaoEditadaChange}
                                      className="w-full"
                                    />
                                    <Input
                                      name="orgao"
                                      value={reclamacaoEditada.orgao}
                                      onChange={handleReclamacaoEditadaChange}
                                      className="w-full"
                                    />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Input
                                    name="reclamante"
                                    value={reclamacaoEditada.reclamante}
                                    onChange={handleReclamacaoEditadaChange}
                                    className="w-full"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Input
                                    name="valorAutorizado"
                                    type="number"
                                    value={reclamacaoEditada.valorAutorizado}
                                    onChange={handleReclamacaoEditadaChange}
                                    className="w-full"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Select value={reclamacaoEditada.status} onValueChange={handleStatusEditadoChange}>
                                    <SelectTrigger className="w-full">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Em andamento">Em andamento</SelectItem>
                                      <SelectItem value="Resolvido">Resolvido</SelectItem>
                                      <SelectItem value="Sem acordo">Sem acordo</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button size="sm" onClick={salvarEdicaoReclamacao}>
                                      <Save className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={cancelarEdicaoReclamacao}>
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </>
                            ) : (
                              <>
                                <TableCell>
                                  {operadores.find((op) => op.id === reclamacao.operadorId)?.username}
                                </TableCell>
                                <TableCell>
                                  <div className="font-medium">{reclamacao.numeroAutos}</div>
                                  <div className="text-sm text-muted-foreground">{reclamacao.orgao}</div>
                                </TableCell>
                                <TableCell>{reclamacao.reclamante}</TableCell>
                                <TableCell>{formatCurrency(reclamacao.valorAutorizado)}</TableCell>
                                <TableCell>
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      reclamacao.status === "Resolvido"
                                        ? "bg-green-100 text-green-800"
                                        : reclamacao.status === "Sem acordo"
                                          ? "bg-amber-100 text-amber-800"
                                          : "bg-amber-100 text-amber-800"
                                    }`}
                                  >
                                    {reclamacao.status}
                                  </span>
                                </TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => iniciarEdicaoReclamacao(reclamacao)}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => excluirReclamacao(reclamacao.id)}
                                    >
                                      <Trash className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </>
                            )}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="operadores">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Novo Operador</CardTitle>
                  <CardDescription>Adicione um novo operador ao sistema</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="username">Nome de Usuário</Label>
                      <Input
                        id="username"
                        name="username"
                        placeholder="Nome de usuário"
                        value={novoOperador.username}
                        onChange={handleNovoOperadorChange}
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Senha</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="Senha"
                        value={novoOperador.password}
                        onChange={handleNovoOperadorChange}
                      />
                    </div>
                  </div>
                  <Button className="mt-4" onClick={adicionarOperador}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Operador
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Operadores Cadastrados</CardTitle>
                  <CardDescription>Lista de todos os operadores</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Nome de Usuário</TableHead>
                        <TableHead>Senha</TableHead>
                        <TableHead>Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {operadores.map((operador) => (
                        <TableRow key={operador.id}>
                          <TableCell>{operador.id}</TableCell>
                          <TableCell>{operador.username}</TableCell>
                          <TableCell>••••••</TableCell>
                          <TableCell>
                            <Button size="sm" variant="destructive" onClick={() => excluirOperador(operador.id)}>
                              <Trash className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
