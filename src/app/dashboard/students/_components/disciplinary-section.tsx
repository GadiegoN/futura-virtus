"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import {
  createDisciplinaryRecord,
  deleteDisciplinaryRecord,
} from "@/actions/disciplinary-action";
import { toast } from "sonner";
import { format } from "date-fns";
import { SeverityLevel } from "@prisma/client";

interface Record {
  id: string;
  description: string;
  date: Date;
  severity: SeverityLevel;
}

interface DisciplinarySectionProps {
  studentId: string;
  records: Record[];
}

const SEVERITY_MAP = {
  LOW: { label: "Leve", color: "bg-blue-100 text-blue-800 border-blue-200" },
  MEDIUM: {
    label: "Média",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  HIGH: {
    label: "Grave",
    color: "bg-orange-100 text-orange-800 border-orange-200",
  },
  CRITICAL: {
    label: "Crítica",
    color: "bg-red-100 text-red-800 border-red-200",
  },
};

export function DisciplinarySection({
  studentId,
  records,
}: DisciplinarySectionProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function handleCreate(formData: FormData) {
    setIsPending(true);
    formData.append("studentId", studentId);

    const res = await createDisciplinaryRecord(formData);
    setIsPending(false);

    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("Ocorrência registrada.");
      setOpen(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Apagar este registro?")) return;
    await deleteDisciplinaryRecord(id, studentId);
    toast.success("Registro removido.");
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          Histórico Disciplinar
        </CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" /> Registrar
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Ocorrência</DialogTitle>
            </DialogHeader>
            <form action={handleCreate} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Descrição do Fato</Label>
                <Textarea
                  name="description"
                  placeholder="Ex: Conversa paralela, uso de celular..."
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data</Label>
                  <Input type="date" name="date" required />
                </div>
                <div className="space-y-2">
                  <Label>Gravidade</Label>
                  <Select name="severity" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Leve</SelectItem>
                      <SelectItem value="MEDIUM">Média</SelectItem>
                      <SelectItem value="HIGH">Grave</SelectItem>
                      <SelectItem value="CRITICAL">Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                Salvar Registro
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {records.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Nenhuma ocorrência registrada.
          </p>
        ) : (
          <div className="space-y-4">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="flex items-start justify-between p-3 border rounded-lg bg-gray-50 dark:bg-gray-800/50"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant="secondary"
                      className={SEVERITY_MAP[rec.severity].color}
                    >
                      {SEVERITY_MAP[rec.severity].label}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-medium">
                      {format(rec.date, "dd/MM/yyyy")}
                    </span>
                  </div>
                  <p className="text-sm">{rec.description}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-muted-foreground hover:text-red-600"
                  onClick={() => handleDelete(rec.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
