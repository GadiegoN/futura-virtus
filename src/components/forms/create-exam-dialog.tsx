"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { createExam } from "@/actions/exam-action";

interface Term {
  id: string;
  name: string;
}

interface CreateExamDialogProps {
  classSubjectId: string;
  terms: Term[];
}

export function CreateExamDialog({
  classSubjectId,
  terms,
}: CreateExamDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);

    const title = formData.get("title") as string;
    const dateStr = formData.get("date") as string;
    const academicTermId = formData.get("academicTermId") as string;
    const maxGradeStr = formData.get("maxGrade") as string;

    // Conversão manual para garantir tipos
    const payload = {
      classSubjectId,
      title,
      date: new Date(dateStr),
      academicTermId,
      maxGrade: parseFloat(maxGradeStr || "10"),
    };

    const result = await createExam(payload);
    setIsPending(false);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Avaliação criada!");
      setOpen(false);
      formRef.current?.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Nova Avaliação
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Criar Avaliação</DialogTitle>
        </DialogHeader>

        <form ref={formRef} action={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Título da Avaliação</Label>
            <Input
              name="title"
              placeholder="Ex: Prova Bimestral, Trabalho..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data</Label>
              <Input type="date" name="date" required />
            </div>
            <div className="space-y-2">
              <Label>Valor (Nota Máx)</Label>
              <Input
                type="number"
                name="maxGrade"
                defaultValue="10"
                min="1"
                max="100"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Bimestre / Período</Label>
            <Select name="academicTermId" required>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {terms.map((term) => (
                  <SelectItem key={term.id} value={term.id}>
                    {term.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Criar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
