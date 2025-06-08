"use client"

import { useState } from "react"
import { Search, Filter, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

interface DisputeSearchProps {
  onSearch: (query: string) => void
  onFilterChange: (status: string | null, date: string | null) => void
}

export function DisputeSearch({ onSearch, onFilterChange }: DisputeSearchProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [dateFilter, setDateFilter] = useState<string | null>(null)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [activeFiltersCount, setActiveFiltersCount] = useState(0)

  const handleSearch = () => {
    onSearch(searchQuery)
  }

  const handleFilterChange = (status: string | null, date: string | null) => {
    setStatusFilter(status)
    setDateFilter(date)

    // Contar filtros ativos
    let count = 0
    if (status) count++
    if (date) count++
    setActiveFiltersCount(count)

    onFilterChange(status, date)
  }

  const clearFilters = () => {
    setStatusFilter(null)
    setDateFilter(null)
    setActiveFiltersCount(0)
    onFilterChange(null, null)
  }

  const clearSearch = () => {
    setSearchQuery("")
    onSearch("")
  }

  return (
    <div className="flex flex-col space-y-4 mb-6">
      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Pesquisar disputas..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          {searchQuery && (
            <Button variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3" onClick={clearSearch}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <Button onClick={handleSearch}>Buscar</Button>
        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="relative">
              <Filter className="h-4 w-4 mr-2" />
              Filtros
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-4">
              <h4 className="font-medium">Filtrar Disputas</h4>

              <div className="space-y-2">
                <h5 className="text-sm font-medium">Status</h5>
                <Select
                  value={statusFilter || ""}
                  onValueChange={(value) => handleFilterChange(value || null, dateFilter)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos os status</SelectItem>
                    <SelectItem value="PENDING">Pendente</SelectItem>
                    <SelectItem value="IN_PROGRESS">Em Andamento</SelectItem>
                    <SelectItem value="RESOLVED">Resolvido</SelectItem>
                    <SelectItem value="CANCELLED">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <h5 className="text-sm font-medium">Período</h5>
                <Select
                  value={dateFilter || ""}
                  onValueChange={(value) => handleFilterChange(statusFilter, value || null)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um período" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos os períodos</SelectItem>
                    <SelectItem value="today">Hoje</SelectItem>
                    <SelectItem value="week">Última semana</SelectItem>
                    <SelectItem value="month">Último mês</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Limpar Filtros
                </Button>
                <Button size="sm" onClick={() => setIsFilterOpen(false)}>
                  Aplicar
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Mostrar filtros ativos */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {statusFilter && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Status:{" "}
              {statusFilter === "PENDING"
                ? "Pendente"
                : statusFilter === "IN_PROGRESS"
                  ? "Em Andamento"
                  : statusFilter === "RESOLVED"
                    ? "Resolvido"
                    : "Cancelado"}
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => handleFilterChange(null, dateFilter)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}

          {dateFilter && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Período: {dateFilter === "today" ? "Hoje" : dateFilter === "week" ? "Última semana" : "Último mês"}
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => handleFilterChange(statusFilter, null)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}
