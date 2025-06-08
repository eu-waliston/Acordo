"use client"

import { useState } from "react"
import { Filter, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

interface DocumentSearchFilterProps {
  onSearch: (query: string) => void
  onFilter: (filters: DocumentFilters) => void
}

export interface DocumentFilters {
  fileTypes: string[]
  dateRange: "all" | "today" | "week" | "month"
  uploaders: string[]
}

const FILE_TYPE_OPTIONS = [
  { value: "application/pdf", label: "PDF" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/png", label: "PNG" },
  { value: "image/webp", label: "WebP" },
  { value: "application/msword", label: "DOC" },
  { value: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", label: "DOCX" },
  { value: "application/vnd.ms-excel", label: "XLS" },
  { value: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", label: "XLSX" },
  { value: "text/plain", label: "TXT" },
]

export function DocumentSearchFilter({ onSearch, onFilter }: DocumentSearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState<DocumentFilters>({
    fileTypes: [],
    dateRange: "all",
    uploaders: [],
  })
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [activeFiltersCount, setActiveFiltersCount] = useState(0)

  const handleSearch = () => {
    onSearch(searchQuery)
  }

  const handleFilterChange = (newFilters: Partial<DocumentFilters>) => {
    const updatedFilters = { ...filters, ...newFilters }
    setFilters(updatedFilters)

    // Contar filtros ativos
    let count = 0
    if (updatedFilters.fileTypes.length > 0) count++
    if (updatedFilters.dateRange !== "all") count++
    if (updatedFilters.uploaders.length > 0) count++
    setActiveFiltersCount(count)

    onFilter(updatedFilters)
  }

  const handleFileTypeToggle = (value: string) => {
    const currentFileTypes = [...filters.fileTypes]
    const index = currentFileTypes.indexOf(value)

    if (index === -1) {
      currentFileTypes.push(value)
    } else {
      currentFileTypes.splice(index, 1)
    }

    handleFilterChange({ fileTypes: currentFileTypes })
  }

  const clearFilters = () => {
    const resetFilters = {
      fileTypes: [],
      dateRange: "all",
      uploaders: [],
    }
    setFilters(resetFilters)
    setActiveFiltersCount(0)
    onFilter(resetFilters)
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
            placeholder="Pesquisar documentos..."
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
              <h4 className="font-medium">Filtrar Documentos</h4>

              <div className="space-y-2">
                <h5 className="text-sm font-medium">Tipo de Arquivo</h5>
                <div className="grid grid-cols-2 gap-2">
                  {FILE_TYPE_OPTIONS.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <Checkbox
                        id={`file-type-${option.value}`}
                        checked={filters.fileTypes.includes(option.value)}
                        onCheckedChange={() => handleFileTypeToggle(option.value)}
                      />
                      <Label htmlFor={`file-type-${option.value}`} className="text-sm cursor-pointer">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-sm font-medium">Período</h5>
                <Select
                  value={filters.dateRange}
                  onValueChange={(value) => handleFilterChange({ dateRange: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um período" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os períodos</SelectItem>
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
          {filters.fileTypes.length > 0 && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Tipos: {filters.fileTypes.length} selecionados
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => handleFilterChange({ fileTypes: [] })}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}

          {filters.dateRange !== "all" && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Período:{" "}
              {filters.dateRange === "today" ? "Hoje" : filters.dateRange === "week" ? "Última semana" : "Último mês"}
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => handleFilterChange({ dateRange: "all" })}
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
