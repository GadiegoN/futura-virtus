"use client";

import { useActionState } from "react";
import { authenticate } from "@/actions/auth-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { School, Loader2, LockKeyhole } from "lucide-react";

export default function LoginPage() {
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-950 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="p-3 bg-primary/10 rounded-full">
              <School className="w-8 h-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Futura Virtus</CardTitle>
          <CardDescription>Sistema de Gestão Escolar</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="staff" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="staff">Equipe</TabsTrigger>
              <TabsTrigger value="family">Aluno / Pais</TabsTrigger>
            </TabsList>

            <TabsContent value="staff">
              <form action={formAction} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail Corporativo</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="admin@escola.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Senha</Label>
                    <span className="text-xs text-primary cursor-pointer hover:underline">
                      Esqueceu?
                    </span>
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                  />
                </div>

                {errorMessage && (
                  <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md flex items-center gap-2">
                    <LockKeyhole className="w-4 h-4" />
                    {errorMessage}
                  </div>
                )}

                <Button className="w-full" type="submit" disabled={isPending}>
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                      Entrando...
                    </>
                  ) : (
                    "Acessar Painel"
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="family">
              <div className="py-8 text-center space-y-4">
                <div className="text-muted-foreground text-sm">
                  <p>
                    O acesso para alunos e responsáveis é feito através do{" "}
                    <strong>Portal da Família</strong>.
                  </p>
                </div>
                <Button variant="outline" className="w-full" disabled>
                  Acesso via RA ou CPF (Em breve)
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex justify-center pb-6">
          <p className="text-xs text-muted-foreground text-center px-8">
            Ao entrar, você concorda com os termos de uso e política de
            privacidade da instituição.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
