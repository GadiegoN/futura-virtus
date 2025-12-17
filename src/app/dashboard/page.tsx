import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, DollarSign, GraduationCap, Users } from "lucide-react";
import { StatsCard } from "./_components/stats-card";

export default async function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total de Alunos"
          value={1240}
          icon={GraduationCap}
          description="+18% em relação ao mês passado"
        />
        <StatsCard
          title="Professores Ativos"
          value={42}
          icon={Users}
          description="Corpo docente completo"
        />
        <StatsCard
          title="Receita Mensal"
          value="R$ 142.300"
          icon={DollarSign}
          description="95% das mensalidades em dia"
        />
        <StatsCard
          title="Aulas Hoje"
          value={12}
          icon={Calendar}
          description="3 turmas em período integral"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Visão Geral de Matrículas</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-50 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-md">
              Área do Gráfico
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Atividades Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center">
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    Novo aluno matriculado
                  </p>
                  <p className="text-xs text-muted-foreground">
                    João Silva - 1º Ano A
                  </p>
                </div>
                <div className="ml-auto font-medium text-xs text-muted-foreground">
                  Há 2h
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
