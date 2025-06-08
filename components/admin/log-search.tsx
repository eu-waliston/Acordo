"use client"

import { useState } from "react"
import { Search, Filter, X, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface LogSearchProps {
  onSearch: (query: string) => void
  onFilterChange: (type: string | null, dateRange: [Date | null, Date | null]) => void
}

export function LogSearch({ onSearch, onFilterChange }: LogSearchProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null])
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [activeFiltersCount, setActiveFiltersCount] = useState(0)

  const handleSearch = () => {
    onSearch(searchQuery)
  }

  const handleFilterChange = (type: string | null, range: [Date | null, Date | null]) => {
    setTypeFilter(type)
    setDateRange(range)

    // Contar filtros ativos
    let count = 0
    if (type) count++
    if (range[0] || range[1]) count++
    setActiveFiltersCount(count)

    onFilterChange(type, range)
  }

  const clearFilters = () => {
    setTypeFilter(null)
    setDateRange([null, null])
    setActiveFiltersCount(0)
    onFilterChange(null, [null, null])
  }

  const clearSearch = () => {
    setSearchQuery("")
    onSearch("")
  }

  const formatDateRange = () => {
    if (dateRange[0] && dateRange[1]) {
      return `${format(dateRange[0], "dd/MM/yyyy")} - ${format(dateRange[1], "dd/MM/yyyy")}`
    } else if (dateRange[0]) {
      return `A partir de ${format(dateRange[0], "dd/MM/yyyy")}`
    } else if (dateRange[1]) {
      return `Até ${format(dateRange[1], "dd/MM/yyyy")}`
    }
    return "Selecione um período"
  }

  return (
    <div className="flex flex-col space-y-4 mb-6">
      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Pesquisar logs..."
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
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              {dateRange[0] || dateRange[1] ? formatDateRange() : "Período"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="range"
              selected={{
                from: dateRange[0] || undefined,
                to: dateRange[1] || undefined,
              }}
              onSelect={(range) => {
                const newRange: [Date | null, Date | null] = [range?.from || null, range?.to || null]
                setDateRange(newRange)
                handleFilterChange(typeFilter, newRange)
              }}
              locale={ptBR}
              numberOfMonths={2}
            />
            <div className="p-3 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDateRange([null, null])
                  handleFilterChange(typeFilter, [null, null])
                }}
                className="w-full"
              >
                Limpar Datas
              </Button>
            </div>
          </PopoverContent>
        </Popover>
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
              <h4 className="font-medium">Filtrar Logs</h4>

              <div className="space-y-2">
                <h5 className="text-sm font-medium">Tipo de Log</h5>
                <Select
                  value={typeFilter || ""}
                  onValueChange={(value) => handleFilterChange(value || null, dateRange)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos os tipos</SelectItem>
                    <SelectItem value="AUTH">Autenticação</SelectItem>
                    <SelectItem value="DISPUTE">Disputas</SelectItem>
                    <SelectItem value="USER">Usuários</SelectItem>
                    <SelectItem value="ERROR">Erros</SelectItem>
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
          {typeFilter && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Tipo:{" "}
              {typeFilter === "AUTH"
                ? "Autenticação"
                : typeFilter === "DISPUTE"
                  ? "Disputas"
                  : typeFilter === "USER"
                    ? "Usuários"
                    : "Erros"}
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => handleFilterChange(null, dateRange)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}

          {(dateRange[0] || dateRange[1]) && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Período: {formatDateRange()}
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => handleFilterChange(typeFilter, [null, null])}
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
