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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { createInvoice } from "@/actions/financial-action";

interface StudentOption {
  id: string;
  name: string;
  ra: string;
}

interface CreateInvoiceDialogProps {
  students: StudentOption[];
}

export function CreateInvoiceDialog({ students }: CreateInvoiceDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    const result = await createInvoice(formData);
    setIsPending(false);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Cobrança gerada com sucesso!");
      setOpen(false);
      formRef.current?.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Nova Cobrança
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Lançar Cobrança Avulsa</DialogTitle>
        </DialogHeader>

        <form ref={formRef} action={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Aluno</Label>
            <Select name="studentId" required>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o aluno" />
              </SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} (RA: {s.ra})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Descrição</Label>
            <Input
              name="description"
              placeholder="Ex: Mensalidade, Taxa de Material..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Valor (R$)</Label>
              <div className="relative">
                <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  name="amount"
                  type="number"
                  step="0.01"
                  className="pl-8"
                  placeholder="0,00"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Vencimento</Label>
              <Input name="dueDate" type="date" required />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Gerar Fatura
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
