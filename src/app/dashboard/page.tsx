/* eslint-disable @typescript-eslint/no-explicit-any */
import { getDashboardStats } from "@/actions/dashboard-action";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  GraduationCap,
  DollarSign,
  BookOpen,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AnnouncementsWidget } from "./_components/announcement-widget";

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Visão Geral</h1>
        <p className="text-muted-foreground">
          Bem-vindo ao painel de controle do Futura Virtus.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Alunos
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.counts.students}</div>
            <p className="text-xs text-muted-foreground">Matrículas ativas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Turmas Formadas
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.counts.classes}</div>
            <p className="text-xs text-muted-foreground">Ano letivo corrente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita (Mês)</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(stats.financial.income)}
            </div>
            <p className="text-xs text-muted-foreground">
              Entradas confirmadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              A Receber (Mês)
            </CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(stats.financial.pending)}
            </div>
            <p className="text-xs text-muted-foreground">Faturas em aberto</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Últimas Matrículas</CardTitle>
          </CardHeader>
          <CardContent>
            {!Array.isArray(stats.recentEnrollments) ||
            stats.recentEnrollments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                Nenhuma matrícula recente.
              </div>
            ) : (
              <div className="space-y-8">
                {stats.recentEnrollments.map((item: any) => (
                  <div key={item.id} className="flex items-center">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback>
                        {item.student.user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="ml-4 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {item.student.user.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Entrou na turma: {item.class.code}
                      </p>
                    </div>
                    <div className="ml-auto font-medium text-xs text-muted-foreground">
                      {formatDistanceToNow(item.createdAt, {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Acesso Rápido</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-center gap-4 p-3 rounded-lg border bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 transition-colors cursor-pointer">
              <div className="p-2 bg-primary/10 rounded-full">
                <UserPlus className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Cadastrar Aluno</p>
                <p className="text-xs text-muted-foreground">
                  Inicie uma nova matrícula
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-lg border bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 transition-colors cursor-pointer">
              <div className="p-2 bg-primary/10 rounded-full">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Lançar Chamada</p>
                <p className="text-xs text-muted-foreground">
                  Registre faltas do dia
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="col-span-4 h-125">
          <AnnouncementsWidget announcements={stats.announcements} />
        </div>
      </div>
    </div>
  );
}
