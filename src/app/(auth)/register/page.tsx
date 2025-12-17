"use client";

import { useActionState } from "react";
import { registerFirstUser, RegisterState } from "@/actions/register-action";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react";

const initialState: RegisterState = {
  errors: {},
  globalError: null,
};
export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(
    registerFirstUser,
    initialState
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md border-t-4 border-t-primary shadow-lg">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto bg-primary/10 w-12 h-12 flex items-center justify-center rounded-full mb-4">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-xl">Configuração Inicial</CardTitle>
          <CardDescription>
            Defina o <strong>Administrador Geral</strong> do sistema.
          </CardDescription>

          <div className="mt-2 text-xs bg-amber-50 text-amber-800 p-2 rounded border border-amber-200">
            Atenção: Este cadastro só estará disponível se o banco de dados
            estiver vazio.
          </div>
        </CardHeader>

        <CardContent>
          {state?.globalError && (
            <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="w-4 h-4" />
              {state.globalError}
            </div>
          )}

          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input
                id="name"
                name="name"
                placeholder="Ex: Diretor Carlos"
                className={state?.errors?.name ? "border-red-500" : ""}
              />
              {state?.errors?.name && (
                <p className="text-xs text-red-500 font-medium">
                  {state.errors.name[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail Corporativo</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="admin@escola.com"
                className={state?.errors?.email ? "border-red-500" : ""}
              />
              {state?.errors?.email && (
                <p className="text-xs text-red-500 font-medium">
                  {state.errors.email[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha Mestra</Label>
              <Input
                id="password"
                name="password"
                type="password"
                className={state?.errors?.password ? "border-red-500" : ""}
              />
              {state?.errors?.password && (
                <p className="text-xs text-red-500 font-medium">
                  {state.errors.password[0]}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                  Configurando...
                </>
              ) : (
                "Criar Administrador"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
