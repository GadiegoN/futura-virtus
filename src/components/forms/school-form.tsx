"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { updateSchoolInfo } from "@/actions/settings-action";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

interface SchoolData {
  name: string;
  cnpj: string | null;
  address: string | null;
  phone: string | null;
}

export function SchoolForm({
  initialData,
}: {
  initialData?: SchoolData | null;
}) {
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    const result = await updateSchoolInfo(formData);
    setIsPending(false);

    if (result?.error) toast.error(result.error);
    else toast.success("Dados da escola atualizados!");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dados Institucionais</CardTitle>
        <CardDescription>
          Informações que aparecem em relatórios e cabeçalhos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome da Escola</Label>
            <Input
              id="name"
              name="name"
              defaultValue={initialData?.name}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="cnpj">CNPJ</Label>
              <Input
                id="cnpj"
                name="cnpj"
                defaultValue={initialData?.cnpj || ""}
                placeholder="00.000.000/0000-00"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                name="phone"
                defaultValue={initialData?.phone || ""}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="address">Endereço Completo</Label>
            <Input
              id="address"
              name="address"
              defaultValue={initialData?.address || ""}
            />
          </div>

          <div className="flex justify-end pt-4">
            <Button disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Salvar Alterações
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
