"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

export type ClassColumn = {
  id: string;
  name: string;
  code: string;
  series: string;
  year: string;
  studentsCount: number;
};

export const columns: ColumnDef<ClassColumn>[] = [
  {
    accessorKey: "code",
    header: "Código",
    cell: ({ row }) => (
      <span className="font-mono text-xs">{row.getValue("code")}</span>
    ),
  },
  {
    accessorKey: "series",
    header: "Série",
  },
  {
    accessorKey: "name",
    header: "Identificação",
  },
  {
    accessorKey: "year",
    header: "Ano Letivo",
  },
  {
    accessorKey: "studentsCount",
    header: "Alunos",
    cell: ({ row }) => {
      const count = row.getValue("studentsCount") as number;
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {count} matriculados
        </span>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const id = row.original.id;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Ações</DropdownMenuLabel>

            <DropdownMenuItem asChild>
              <Link href={`/dashboard/classes/${id}`}>
                Ver Detalhes / Alunos
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem>Editar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
