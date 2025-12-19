"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { deleteTeacher } from "@/actions/teacher-action";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function DeleteTeacherButton({ userId }: { userId: string }) {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Tem certeza que deseja remover este professor?")) return;

    setIsPending(true);
    const res = await deleteTeacher(userId);
    setIsPending(false);

    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("Professor removido.");
      router.push("/dashboard/teachers");
      router.refresh();
    }
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
    >
      {isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="mr-2 h-4 w-4" />
      )}
      Excluir Professor
    </Button>
  );
}
