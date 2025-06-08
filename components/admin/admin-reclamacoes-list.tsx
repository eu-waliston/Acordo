"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Eye,
  Trash2,
  Check,
  Download,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Interface para reclamações de apostadores
interface ReclamacaoBase {
  id: string;
  nome: string;
  email: string;
  data: string;
  userType: "apostador" | "operador";
  status: "pendente" | "lida" | "resolvida" | "arquivada";
  notas?: string;
  cpf?: string;
}

// Interface específica para reclamações de apostadores
interface ReclamacaoApostador extends ReclamacaoBase {
  titulo: string;
  caseNumber?: string;
  jurisdicao: {
    cidade: string;
    estado: string;
  };
  descricao: string;
  bookmaker: string;
  tipo: string;
}

// Interface específica para solicitações de operadores
interface ReclamacaoOperador extends ReclamacaoBase {
  tipoSolicitacao: "conciliacao" | "planos";
  urls: string[];
  numeroAutos?: string;
  jurisdicao?: {
    cidade: string;
    estado: string;
  };
}

// Tipo união para representar ambos os tipos de reclamação
type Reclamacao = ReclamacaoApostador | ReclamacaoOperador;

// Função para verificar se é uma reclamação de apostador
function isReclamacaoApostador(
  reclamacao: Reclamacao
): reclamacao is ReclamacaoApostador {
  return reclamacao.userType === "apostador";
}

// Função para verificar se é uma reclamação de operador
function isReclamacaoOperador(
  reclamacao: Reclamacao
): reclamacao is ReclamacaoOperador {
  return reclamacao.userType === "operador";
}

export function AdminReclamacoesList() {
  const [reclamacoes, setReclamacoes] = useState<Reclamacao[]>([]);
  const [filteredReclamacoes, setFilteredReclamacoes] = useState<Reclamacao[]>(
    []
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [tipoFilter, setTipoFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedReclamacao, setSelectedReclamacao] =
    useState<Reclamacao | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [reclamacaoToDelete, setReclamacaoToDelete] = useState<string | null>(
    null
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [activeTab, setActiveTab] = useState("todos");
  const [notas, setNotas] = useState("");
  const [confirmDeleteDialogOpen, setConfirmDeleteDialogOpen] = useState(false);

  useEffect(() => {
    // Carregar reclamações do localStorage
    const loadReclamacoes = () => {
      const storedReclamacoes = localStorage.getItem("reclamacoes");
      if (storedReclamacoes) {
        try {
          const parsedReclamacoes = JSON.parse(storedReclamacoes);
          // Garantir que todas as reclamações tenham um status
          const reclamacoesWithStatus = parsedReclamacoes.map((rec: any) => ({
            ...rec,
            status: rec.status || "pendente",
            notas: rec.notas || "",
          }));
          setReclamacoes(reclamacoesWithStatus);
          setFilteredReclamacoes(reclamacoesWithStatus);
        } catch (error) {
          console.error("Erro ao carregar reclamações:", error);
          setReclamacoes([]);
          setFilteredReclamacoes([]);
        }
      } else {
        // Dados de exemplo para demonstração
        const exampleData: Reclamacao[] = [
          {
            id: "1",
            nome: "João Silva",
            email: "joao@example.com",
            titulo: "Pagamento não recebido",
            caseNumber: "12345-67.2023.8.26.0100",
            jurisdicao: {
              cidade: "São Paulo",
              estado: "SP",
            },
            descricao:
              "Realizei uma aposta que foi vencedora, mas não recebi o pagamento após 15 dias.",
            bookmaker: "BetExample",
            tipo: "Pagamento não recebido",
            data: new Date().toISOString(),
            userType: "apostador",
            status: "pendente",
          },
          {
            id: "2",
            nome: "Maria Souza",
            email: "maria@example.com",
            titulo: "Conta bloqueada sem justificativa",
            jurisdicao: {
              cidade: "Rio de Janeiro",
              estado: "RJ",
            },
            descricao:
              "Minha conta foi bloqueada sem nenhuma explicação ou aviso prévio.",
            bookmaker: "ApostaSegura",
            tipo: "Outro",
            data: new Date(Date.now() - 86400000).toISOString(), // 1 dia atrás
            userType: "apostador",
            status: "pendente",
          },
          {
            id: "3",
            nome: "Empresa de Apostas XYZ",
            email: "contato@xyz.com",
            tipoSolicitacao: "conciliacao",
            urls: ["https://www.xyz.com"],
            numeroAutos: "54321-67.2023.8.26.0100",
            jurisdicao: {
              cidade: "São Paulo",
              estado: "SP",
            },
            data: new Date(Date.now() - 259200000).toISOString(), // 3 dias atrás
            userType: "operador",
            status: "pendente",
          },
        ];
        setReclamacoes(exampleData);
        setFilteredReclamacoes(exampleData);
        localStorage.setItem("reclamacoes", JSON.stringify(exampleData));
      }
    };

    loadReclamacoes();
  }, []);

  useEffect(() => {
    // Filtrar reclamações com base nos critérios
    let result = [...reclamacoes];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((rec) => {
        // Campos comuns
        const nameMatch = rec.nome.toLowerCase().includes(term);
        const emailMatch = rec.email.toLowerCase().includes(term);

        // Campos específicos por tipo
        if (isReclamacaoApostador(rec)) {
          return (
            nameMatch ||
            emailMatch ||
            rec.titulo.toLowerCase().includes(term) ||
            rec.bookmaker.toLowerCase().includes(term) ||
            rec.descricao.toLowerCase().includes(term)
          );
        } else if (isReclamacaoOperador(rec)) {
          return (
            nameMatch ||
            emailMatch ||
            (rec.urls &&
              rec.urls.some((url) => url.toLowerCase().includes(term))) ||
            (rec.numeroAutos && rec.numeroAutos.toLowerCase().includes(term))
          );
        }

        return nameMatch || emailMatch;
      });
    }

    if (tipoFilter && tipoFilter !== "all") {
      result = result.filter((rec) => {
        if (isReclamacaoApostador(rec)) {
          return rec.tipo === tipoFilter;
        } else if (isReclamacaoOperador(rec)) {
          return rec.tipoSolicitacao === tipoFilter;
        }
        return false;
      });
    }

    if (statusFilter && statusFilter !== "all") {
      result = result.filter((rec) => rec.status === statusFilter);
    }

    // Filtrar por tab ativo
    if (activeTab === "pendentes") {
      result = result.filter((rec) => rec.status === "pendente");
    } else if (activeTab === "lidas") {
      result = result.filter((rec) => rec.status === "lida");
    } else if (activeTab === "resolvidas") {
      result = result.filter((rec) => rec.status === "resolvida");
    } else if (activeTab === "arquivadas") {
      result = result.filter((rec) => rec.status === "arquivada");
    }

    // Ordenar por data
    result.sort((a, b) => {
      const dateA = new Date(a.data).getTime();
      const dateB = new Date(b.data).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });

    setFilteredReclamacoes(result);
  }, [reclamacoes, searchTerm, tipoFilter, statusFilter, sortOrder, activeTab]);

  const viewReclamacao = (reclamacao: Reclamacao) => {
    setSelectedReclamacao(reclamacao);
    setNotas(reclamacao.notas || "");
    setIsDialogOpen(true);

    // Se a reclamação estiver pendente, marcá-la como lida automaticamente
    if (reclamacao.status === "pendente") {
      markAsRead(reclamacao.id, false);
    }
  };

  const markAsRead = (id: string, showToast = true) => {
    const updatedReclamacoes = reclamacoes.map((rec) =>
      rec.id === id
        ? { ...rec, status: rec.status === "pendente" ? "lida" : rec.status }
        : rec
    );
    setReclamacoes(updatedReclamacoes);
    localStorage.setItem("reclamacoes", JSON.stringify(updatedReclamacoes));

    if (showToast) {
      toast({
        title: "Reclamação marcada como lida",
        description: "A reclamação foi marcada como lida com sucesso.",
      });
    }
  };

  const markAsResolved = (id: string) => {
    // const updatedReclamacoes = reclamacoes.map((rec) => (rec.id === id ? { ...rec, status: "resolvida" } : rec))
    const updatedReclamacoes = reclamacoes.map((rec) =>
      rec.id === id ? { ...rec, status: "resolvida" } : rec
    );
    setReclamacoes(updatedReclamacoes)
    localStorage.setItem("reclamacoes", JSON.stringify(updatedReclamacoes));

    toast({
      title: "Reclamação resolvida",
      description: "A reclamação foi marcada como resolvida com sucesso.",
    });

    setIsDialogOpen(false);
  };

  const archiveReclamacao = (id: string) => {
    const updatedReclamacoes = reclamacoes.map((rec) =>
      rec.id === id ? { ...rec, status: "arquivada" } : rec
    );
    setReclamacoes(updatedReclamacoes);
    localStorage.setItem("reclamacoes", JSON.stringify(updatedReclamacoes));

    toast({
      title: "Reclamação arquivada",
      description: "A reclamação foi arquivada com sucesso.",
    });

    setIsDialogOpen(false);
  };

  const confirmDeleteReclamacao = (id: string) => {
    setReclamacaoToDelete(id);
    setConfirmDeleteDialogOpen(true);
  };

  const deleteReclamacao = () => {
    if (!reclamacaoToDelete) return;

    const updatedReclamacoes = reclamacoes.filter(
      (rec) => rec.id !== reclamacaoToDelete
    );
    setReclamacoes(updatedReclamacoes);
    localStorage.setItem("reclamacoes", JSON.stringify(updatedReclamacoes));

    toast({
      title: "Reclamação excluída",
      description: "A reclamação foi excluída permanentemente.",
    });

    setConfirmDeleteDialogOpen(false);
    setReclamacaoToDelete(null);
    setIsDialogOpen(false);
  };

  const saveNotas = () => {
    if (!selectedReclamacao) return;

    const updatedReclamacoes = reclamacoes.map((rec) =>
      rec.id === selectedReclamacao.id ? { ...rec, notas } : rec
    );
    setReclamacoes(updatedReclamacoes);
    localStorage.setItem("reclamacoes", JSON.stringify(updatedReclamacoes));

    toast({
      title: "Notas salvas",
      description: "As notas foram salvas com sucesso.",
    });
  };

  const exportToCSV = () => {
    // Preparar dados para exportação
    const headers = [
      "ID",
      "Nome",
      "Email",
      "CPF",
      "Tipo de Usuário",
      "Tipo de Solicitação/Reclamação",
      "Data",
      "Status",
      "Notas",
    ].join(",");

    const rows = filteredReclamacoes.map((rec) => {
      const baseData = [
        rec.id,
        `"${rec.nome.replace(/"/g, '""')}"`,
        `"${rec.email.replace(/"/g, '""')}"`,
        `"${rec.cpf || ""}"`,
        rec.userType === "apostador" ? "Apostador" : "Operador",
        isReclamacaoApostador(rec)
          ? rec.tipo
          : isReclamacaoOperador(rec)
            ? rec.tipoSolicitacao
            : "",
        new Date(rec.data).toLocaleDateString("pt-BR"),
        rec.status,
        `"${(rec.notas || "").replace(/"/g, '""')}"`,
      ];

      return baseData.join(",");
    });

    const csvContent = [headers, ...rows].join("\n");

    // Criar blob e link para download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `reclamacoes_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Exportação concluída",
      description: "Os dados foram exportados com sucesso.",
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pendente":
        return (
          <Badge variant="destructive" className="ml-2">
            <Clock className="h-3 w-3 mr-1" />
            Pendente
          </Badge>
        );
      case "lida":
        return (
          <Badge variant="outline" className="ml-2">
            <Check className="h-3 w-3 mr-1" />
            Lida
          </Badge>
        );
      case "resolvida":
        return (
          <Badge variant="success" className="ml-2">
            <CheckCircle className="h-3 w-3 mr-1" />
            Resolvida
          </Badge>
        );
      case "arquivada":
        return (
          <Badge variant="secondary" className="ml-2">
            <AlertCircle className="h-3 w-3 mr-1" />
            Arquivada
          </Badge>
        );
      default:
        return null;
    }
  };

  const tiposReclamacao = [
    "Pagamento não recebido",
    "Aposta cancelada incorretamente",
    "Resultado incorreto",
    "Bônus não aplicado",
    "Contestação de pagamento",
    "Violação de termos",
    "Múltiplas contas",
    "Uso de VPN",
    "Outro",
    "conciliacao",
    "planos",
  ];

  const pendingCount = reclamacoes.filter(
    (rec) => rec.status === "pendente"
  ).length;
  const resolvedCount = reclamacoes.filter(
    (rec) => rec.status === "resolvida"
  ).length;
  const totalCount = reclamacoes.length;

  // Função para obter o título da reclamação
  const getReclamacaoTitle = (reclamacao: Reclamacao) => {
    if (isReclamacaoApostador(reclamacao)) {
      return reclamacao.titulo;
    } else if (isReclamacaoOperador(reclamacao)) {
      return reclamacao.tipoSolicitacao === "conciliacao"
        ? "Solicitação de Conciliação"
        : "Solicitação de Informações sobre Planos";
    }
    return "Solicitação";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2">
        <div className="flex flex-wrap gap-2 mb-2">
          <div className="bg-white rounded-md p-2 shadow-sm flex items-center">
            <div className="text-sm font-medium text-muted-foreground">
              Total:
            </div>
            <div className="text-lg font-bold ml-2">{totalCount}</div>
          </div>
          <div className="bg-white rounded-md p-2 shadow-sm flex items-center">
            <div className="text-sm font-medium text-muted-foreground">
              Pendentes:
            </div>
            <div className="text-lg font-bold ml-2 text-red-500">
              {pendingCount}
            </div>
          </div>
          <div className="bg-white rounded-md p-2 shadow-sm flex items-center">
            <div className="text-sm font-medium text-muted-foreground">
              Resolvidas:
            </div>
            <div className="text-lg font-bold ml-2 text-green-500">
              {resolvedCount}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Input
            placeholder="Buscar por nome, email, título..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Eye className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex gap-2">
          <Select
            value={tipoFilter || "all"}
            onValueChange={(value) =>
              setTipoFilter(value === "all" ? null : value)
            }
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {tiposReclamacao.map((tipo) => (
                <SelectItem key={tipo} value={tipo}>
                  {tipo === "conciliacao"
                    ? "Conciliação (Operador)"
                    : tipo === "planos"
                      ? "Planos (Operador)"
                      : tipo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter || "all"}
            onValueChange={(value) =>
              setStatusFilter(value === "all" ? null : value)
            }
          >
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pendente">Pendentes</SelectItem>
              <SelectItem value="lida">Lidas</SelectItem>
              <SelectItem value="resolvida">Resolvidas</SelectItem>
              <SelectItem value="arquivada">Arquivadas</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="w-full md:w-auto"
          >
            Data {sortOrder === "asc" ? "↑" : "↓"}
          </Button>

          <Button
            variant="outline"
            onClick={exportToCSV}
            className="w-full md:w-auto"
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      <Tabs
        defaultValue="todos"
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid grid-cols-5 mb-4">
          <TabsTrigger value="todos">Todos</TabsTrigger>
          <TabsTrigger value="pendentes" className="relative">
            Pendentes
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="lidas">Lidas</TabsTrigger>
          <TabsTrigger value="resolvidas">Resolvidas</TabsTrigger>
          <TabsTrigger value="arquivadas">Arquivadas</TabsTrigger>
        </TabsList>

        <TabsContent value="todos" className="mt-0">
          {renderReclamacoesList()}
        </TabsContent>
        <TabsContent value="pendentes" className="mt-0">
          {renderReclamacoesList()}
        </TabsContent>
        <TabsContent value="lidas" className="mt-0">
          {renderReclamacoesList()}
        </TabsContent>
        <TabsContent value="resolvidas" className="mt-0">
          {renderReclamacoesList()}
        </TabsContent>
        <TabsContent value="arquivadas" className="mt-0">
          {renderReclamacoesList()}
        </TabsContent>
      </Tabs>

      {/* Dialog de visualização de reclamação */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {selectedReclamacao && (
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                {getReclamacaoTitle(selectedReclamacao)}
                {getStatusBadge(selectedReclamacao.status)}
              </DialogTitle>
              <DialogDescription>
                Registrado em {formatDate(selectedReclamacao.data)}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-sm">
                    Informações do Usuário
                  </h4>
                  <div className="mt-2 space-y-2">
                    <p className="text-sm">
                      <span className="font-medium">Nome:</span>{" "}
                      {selectedReclamacao.nome}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium">Email:</span>{" "}
                      {selectedReclamacao.email}
                    </p>
                    {selectedReclamacao.cpf && (
                      <p className="text-sm">
                        <span className="font-medium">CPF:</span>{" "}
                        {selectedReclamacao.cpf}
                      </p>
                    )}
                    <p className="text-sm">
                      <span className="font-medium">Tipo de Usuário:</span>{" "}
                      {selectedReclamacao.userType === "apostador"
                        ? "Apostador"
                        : "Operador"}
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Detalhes</h4>
                  <div className="mt-2 space-y-2">
                    {isReclamacaoApostador(selectedReclamacao) && (
                      <>
                        <p className="text-sm">
                          <span className="font-medium">Casa de Apostas:</span>{" "}
                          {selectedReclamacao.bookmaker}
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Tipo:</span>{" "}
                          {selectedReclamacao.tipo}
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">
                            Número do Processo:
                          </span>{" "}
                          {selectedReclamacao.caseNumber || "Não informado"}
                        </p>
                      </>
                    )}
                    {isReclamacaoOperador(selectedReclamacao) && (
                      <>
                        <p className="text-sm">
                          <span className="font-medium">
                            Tipo de Solicitação:
                          </span>{" "}
                          {selectedReclamacao.tipoSolicitacao === "conciliacao"
                            ? "Conciliação"
                            : "Informações sobre Planos"}
                        </p>
                        {selectedReclamacao.numeroAutos && (
                          <p className="text-sm">
                            <span className="font-medium">
                              Número do Processo:
                            </span>{" "}
                            {selectedReclamacao.numeroAutos}
                          </p>
                        )}
                        <p className="text-sm">
                          <span className="font-medium">URLs:</span>
                        </p>
                        <ul className="list-disc pl-5">
                          {selectedReclamacao.urls.map((url, index) => (
                            <li key={index} className="text-sm">
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                              >
                                {url}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    {(isReclamacaoApostador(selectedReclamacao) ||
                      (isReclamacaoOperador(selectedReclamacao) &&
                        selectedReclamacao.jurisdicao)) && (
                      <p className="text-sm">
                        <span className="font-medium">Jurisdição:</span>{" "}
                        {isReclamacaoApostador(selectedReclamacao)
                          ? `${selectedReclamacao.jurisdicao.cidade}, ${selectedReclamacao.jurisdicao.estado}`
                          : isReclamacaoOperador(selectedReclamacao) &&
                              selectedReclamacao.jurisdicao
                            ? `${selectedReclamacao.jurisdicao.cidade}, ${selectedReclamacao.jurisdicao.estado}`
                            : "Não informada"}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              {isReclamacaoApostador(selectedReclamacao) && (
                <div>
                  <h4 className="font-semibold text-sm">Descrição Detalhada</h4>
                  <p className="mt-2 text-sm whitespace-pre-wrap p-3 bg-gray-50 rounded-md border">
                    {selectedReclamacao.descricao}
                  </p>
                </div>
              )}
              <div>
                <h4 className="font-semibold text-sm mb-2">
                  Notas Administrativas
                </h4>
                <Textarea
                  placeholder="Adicione notas internas sobre esta solicitação..."
                  className="min-h-[100px]"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                />
                <Button onClick={saveNotas} className="mt-2" size="sm">
                  Salvar Notas
                </Button>
              </div>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex flex-wrap gap-2">
                {selectedReclamacao.status === "pendente" && (
                  <Button
                    onClick={() => markAsRead(selectedReclamacao.id)}
                    variant="outline"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Marcar como Lida
                  </Button>
                )}
                {(selectedReclamacao.status === "pendente" ||
                  selectedReclamacao.status === "lida") && (
                  <Button
                    onClick={() => markAsResolved(selectedReclamacao.id)}
                    variant="outline"
                    className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Marcar como Resolvida
                  </Button>
                )}
                {selectedReclamacao.status !== "arquivada" && (
                  <Button
                    onClick={() => archiveReclamacao(selectedReclamacao.id)}
                    variant="outline"
                    className="bg-gray-50 hover:bg-gray-100"
                  >
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Arquivar
                  </Button>
                )}
              </div>
              <Button
                onClick={() => confirmDeleteReclamacao(selectedReclamacao.id)}
                variant="destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* Dialog de confirmação de exclusão */}
      <Dialog
        open={confirmDeleteDialogOpen}
        onOpenChange={setConfirmDeleteDialogOpen}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir esta solicitação? Esta ação não
              pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button
              onClick={() => setConfirmDeleteDialogOpen(false)}
              variant="outline"
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={deleteReclamacao}
              variant="destructive"
              className="flex-1"
            >
              Sim, Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );

  function renderReclamacoesList() {
    if (filteredReclamacoes.length === 0) {
      return (
        <div className="text-center py-10">
          <p className="text-muted-foreground">
            Nenhuma solicitação encontrada.
          </p>
        </div>
      );
    }

    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredReclamacoes.map((reclamacao) => (
          <Card
            key={reclamacao.id}
            className={`overflow-hidden ${reclamacao.status === "pendente" ? "border-red-200 bg-red-50" : ""}`}
          >
            <CardContent className="p-0">
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold truncate">
                    {getReclamacaoTitle(reclamacao)}
                  </h3>
                  <div className="flex items-center">
                    <Badge
                      variant={
                        reclamacao.userType === "apostador"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {reclamacao.userType === "apostador"
                        ? "Apostador"
                        : "Operador"}
                    </Badge>
                    {getStatusBadge(reclamacao.status)}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-1">
                  <span className="font-medium">Nome:</span> {reclamacao.nome}
                </p>
                <p className="text-sm text-muted-foreground mb-1">
                  <span className="font-medium">Email:</span> {reclamacao.email}
                </p>
                {isReclamacaoApostador(reclamacao) && (
                  <>
                    <p className="text-sm text-muted-foreground mb-1">
                      <span className="font-medium">Casa de Apostas:</span>{" "}
                      {reclamacao.bookmaker}
                    </p>
                    <p className="text-sm text-muted-foreground mb-1">
                      <span className="font-medium">Tipo:</span>{" "}
                      {reclamacao.tipo}
                    </p>
                  </>
                )}
                {isReclamacaoOperador(reclamacao) && (
                  <p className="text-sm text-muted-foreground mb-1">
                    <span className="font-medium">Tipo:</span>{" "}
                    {reclamacao.tipoSolicitacao === "conciliacao"
                      ? "Conciliação"
                      : "Informações sobre Planos"}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mb-3">
                  <span className="font-medium">Data:</span>{" "}
                  {formatDate(reclamacao.data)}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => viewReclamacao(reclamacao)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Detalhes
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Filter className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {reclamacao.status === "pendente" && (
                        <DropdownMenuItem
                          onClick={() => markAsRead(reclamacao.id)}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Marcar como Lida
                        </DropdownMenuItem>
                      )}
                      {(reclamacao.status === "pendente" ||
                        reclamacao.status === "lida") && (
                        <DropdownMenuItem
                          onClick={() => markAsResolved(reclamacao.id)}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Marcar como Resolvida
                        </DropdownMenuItem>
                      )}
                      {reclamacao.status !== "arquivada" && (
                        <DropdownMenuItem
                          onClick={() => archiveReclamacao(reclamacao.id)}
                        >
                          <AlertCircle className="h-4 w-4 mr-2" />
                          Arquivar
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => confirmDeleteReclamacao(reclamacao.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }
}
