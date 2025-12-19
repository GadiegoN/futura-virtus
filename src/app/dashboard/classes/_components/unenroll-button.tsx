"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Loader2, UserMinus, User2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import Link from "next/link";
import { unenrollStudent } from "@/actions/enrollment-action";

interface UnenrollButtonProps {
  enrollmentId: string;
  classId: string;
  studentId: string;
}

export function StudentActionsMenu({
  enrollmentId,
  classId,
  studentId,
}: UnenrollButtonProps) {
  const [isPending, setIsPending] = useState(false);

  async function handleUnenroll() {
    if (!confirm("Tem certeza que deseja remover este aluno da turma?")) return;

    setIsPending(true);
    const res = await unenrollStudent(enrollmentId, classId);
    setIsPending(false);

    if (res?.error) toast.error(res.error);
    else toast.success("Aluno removido.");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MoreHorizontal className="w-4 h-4" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/dashboard/students/${studentId}`}>
            <User2 className="mr-2 h-4 w-4" /> Ver Perfil Completo
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleUnenroll}
          className="text-red-600 focus:text-red-600 focus:bg-red-50"
        >
          <UserMinus className="mr-2 h-4 w-4" /> Remover da Turma
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
