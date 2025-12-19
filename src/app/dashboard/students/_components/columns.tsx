"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
  Copy,
  Eye,
  FileText,
  MoreHorizontal,
  Pencil,
  UserX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { StudentListDTO } from "@/types/students";
import Link from "next/link";

export const columns: ColumnDef<StudentListDTO>[] = [
  {
    accessorKey: "registrationNumber",
    header: "RA / Matrícula",
    cell: ({ row }) => (
      <span className="font-mono">
        {row.getValue("registrationNumber") || "N/A"}
      </span>
    ),
  },
  {
    accessorKey: "name",
    header: "Nome do Aluno",
  },
  {
    accessorKey: "email",
    header: "E-mail",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.getValue("status");
      return (
        <span
          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            isActive
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
          }`}
        >
          {isActive ? "Ativo" : "Inativo"}
        </span>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Data Cadastro",
    cell: ({ row }) => {
      return format(new Date(row.getValue("createdAt")), "dd/MM/yyyy", {
        locale: ptBR,
      });
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const student = row.original;

      const profileId = student.studentProfile?.id;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Abrir menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Ações</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(student.id)}
            >
              <Copy className="mr-2 h-4 w-4" /> Copiar ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/students/${profileId}`}>
                <Eye className="mr-2 h-4 w-4" /> Ver Detalhes
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Pencil className="mr-2 h-4 w-4" /> Editar Aluno
            </DropdownMenuItem>
            {profileId && (
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/students/${profileId}/report-card`}>
                  <FileText className="mr-2 h-4 w-4" /> Boletim Escolar
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem className="text-red-600">
              <UserX className="mr-2 h-4 w-4 text-red-600" /> Desativar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
