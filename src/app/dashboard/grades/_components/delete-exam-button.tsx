"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { deleteExam } from "@/actions/enrollment-action";

export function DeleteExamButton({ examId }: { examId: string }) {
  const [isPending, setIsPending] = useState(false);

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();

    if (
      !confirm(
        "Tem certeza? Todas as notas lançadas nesta avaliação serão perdidas."
      )
    )
      return;

    setIsPending(true);
    const result = await deleteExam(examId);
    setIsPending(false);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Avaliação excluída.");
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50"
      onClick={handleDelete}
      disabled={isPending}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </Button>
  );
}
