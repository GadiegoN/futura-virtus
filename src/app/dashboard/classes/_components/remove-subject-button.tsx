"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { removeSubjectFromClass } from "@/actions/class-subject-action";
import { toast } from "sonner";

export function RemoveSubjectButton({
  id,
  classId,
}: {
  id: string;
  classId: string;
}) {
  const [isPending, setIsPending] = useState(false);

  async function handleRemove() {
    if (
      !confirm(
        "Remover esta disciplina da grade? Isso apagará também os horários dela."
      )
    )
      return;

    setIsPending(true);
    const res = await removeSubjectFromClass(id, classId);
    setIsPending(false);

    if (res?.error) toast.error(res.error);
    else toast.success("Disciplina removida.");
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-red-600"
      onClick={handleRemove}
      disabled={isPending}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
    </Button>
  );
}
