"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Eye } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  isActive: boolean
}

interface RecentUsersProps {
  limit?: number
}

export function RecentUsers({ limit = 5 }: RecentUsersProps) {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(`/api/admin/users?limit=${limit}`)
        if (!response.ok) {
          throw new Error("Falha ao buscar usuários")
        }
        const data = await response.json()
        setUsers(data)
      } catch (error) {
        console.error("Erro ao buscar usuários:", error)
        setUsers([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchUsers()
  }, [limit])

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return <Badge variant="default">Admin</Badge>
      case "OPERATOR":
        return <Badge variant="secondary">Operador</Badge>
      case "BETTOR":
        return <Badge variant="outline">Apostador</Badge>
      default:
        return <Badge variant="outline">{role}</Badge>
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: limit }).map((_, i) => (
          <div key={i} className="flex items-center justify-between p-4 border rounded-md">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        ))}
      </div>
    )
  }

  if (users.length === 0) {
    return <p className="text-center text-muted-foreground py-4">Nenhum usuário encontrado.</p>
  }

  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between p-4 border rounded-md">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={`/api/avatar/${user.id}`} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-medium">{user.name}</h4>
                {getRoleBadge(user.role)}
              </div>
              <p className="text-sm text-muted-foreground">
                {user.email} • {formatDistanceToNow(new Date(user.createdAt), { locale: ptBR, addSuffix: true })}
              </p>
            </div>
          </div>
          <Link href={`/dashboard/admin/users/${user.id}`}>
            <Button variant="ghost" size="icon">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ))}
    </div>
  )
}
