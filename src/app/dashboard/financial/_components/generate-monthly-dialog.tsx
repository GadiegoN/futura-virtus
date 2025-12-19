"use client";

import { useState } from "react";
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
import { Layers, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { generateMonthlyFees } from "@/actions/financial-action";
interface ClassOption {
  id: string;
  name: string;
}

export function GenerateMonthlyDialog({ classes }: { classes: ClassOption[] }) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    if (!confirm("Confirma a geração dessas cobranças?")) return;

    setIsPending(true);
    const res = await generateMonthlyFees(formData);
    setIsPending(false);

    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success(`Sucesso! ${res.count} faturas geradas.`);
      setOpen(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Layers className="mr-2 h-4 w-4" />
          Gerar em Massa
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Gerar Cobrança em Massa</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Filtrar por Turma</Label>
            <Select name="classId" defaultValue="all">
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Turmas (Geral)</SelectItem>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[10px] text-muted-foreground">
              Selecione &quot;Todas&quot; para aplicar o mesmo valor para a
              escola inteira.
            </p>
          </div>

          <div className="space-y-2">
            <Label>Descrição</Label>
            <Input
              name="description"
              placeholder="Ex: Mensalidade Maio/2025"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Valor (R$)</Label>
              <Input
                name="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Vencimento</Label>
              <Input name="dueDate" type="date" required />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <Loader2 className="animate-spin mr-2 h-4 w-4" />
            ) : (
              "Gerar Cobranças"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
