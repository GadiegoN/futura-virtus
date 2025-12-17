"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createSubject } from "@/actions/subject-action";

export function SubjectForm() {
  const formRef = useRef<HTMLFormElement>(null);

  async function handleAction(formData: FormData) {
    const result = await createSubject(formData);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Disciplina adicionada!");
      formRef.current?.reset();
    }
  }

  return (
    <form ref={formRef} action={handleAction} className="flex gap-4 items-end">
      <div className="grid gap-2 flex-1">
        <label htmlFor="name" className="text-sm font-medium">
          Nome
        </label>
        <Input id="name" name="name" placeholder="Ex: Matemática" required />
      </div>
      <div className="grid gap-2 w-32">
        <label htmlFor="code" className="text-sm font-medium">
          Sigla
        </label>
        <Input id="code" name="code" placeholder="MAT" />
      </div>
      <Button type="submit">
        <Plus className="w-4 h-4 mr-2" /> Adicionar
      </Button>
    </form>
  );
}
