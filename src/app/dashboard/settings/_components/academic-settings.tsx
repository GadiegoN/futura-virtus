/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import {
  createAcademicYear,
  createGradeLevel,
  toggleAcademicYearStatus,
} from "@/actions/settings-action";
import { toast } from "sonner";
import { format } from "date-fns";

interface Props {
  years: any[];
  grades: any[];
}

export function AcademicSettings({ years, grades }: Props) {
  async function handleCreateYear(formData: FormData) {
    const res = await createAcademicYear(formData);
    if (res?.error) toast.error(res.error);
    else toast.success("Ano letivo criado!");
  }

  async function handleToggleYear(id: string, currentStatus: boolean) {
    const res = await toggleAcademicYearStatus(id, !currentStatus);
    if (res?.error) toast.error(res.error);
    else toast.success("Status atualizado!");
  }

  async function handleCreateGrade(formData: FormData) {
    const res = await createGradeLevel(formData);
    if (res?.error) toast.error(res.error);
    else toast.success("Série adicionada!");
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Anos Letivos</CardTitle>
            <CardDescription>Defina o calendário acadêmico.</CardDescription>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" /> Novo
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo Ano Letivo</DialogTitle>
              </DialogHeader>
              <form action={handleCreateYear} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Nome (Ex: 2026)</Label>
                  <Input name="name" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Início</Label>
                    <Input type="date" name="startDate" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Fim</Label>
                    <Input type="date" name="endDate" required />
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Criar
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Ativo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {years.map((y) => (
                <TableRow key={y.id}>
                  <TableCell className="font-medium">{y.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {format(y.startDate, "dd/MM/yy")} -{" "}
                    {format(y.endDate, "dd/MM/yy")}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={y.isActive}
                      onCheckedChange={() => handleToggleYear(y.id, y.isActive)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Séries / Graus</CardTitle>
            <CardDescription>Níveis de ensino ofertados.</CardDescription>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" /> Nova
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nova Série</DialogTitle>
              </DialogHeader>
              <form action={handleCreateGrade} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Nome (Ex: 3º Ano Fundamental)</Label>
                  <Input name="name" required />
                </div>
                <Button type="submit" className="w-full">
                  Adicionar
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {grades.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between p-3 border rounded-md bg-gray-50 dark:bg-gray-900/50"
              >
                <span className="font-medium">{g.name}</span>
              </div>
            ))}
            {grades.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nenhuma série cadastrada.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
