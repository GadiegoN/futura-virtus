import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { PlusCircle, Mail, Calendar } from "lucide-react";
import Link from "next/link";
import { UserRole } from "@prisma/client";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function getTeachers() {
  return await prisma.user.findMany({
    where: { role: UserRole.TEACHER },
    include: { teacherProfile: true },
    orderBy: { name: "asc" },
  });
}

export default async function TeachersPage() {
  const teachers = await getTeachers();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Professores</h1>
          <p className="text-muted-foreground">
            Gestão do corpo docente da escola.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/teachers/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Novo Professor
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teachers.map((teacher) => (
          <Link key={teacher.id} href={`/dashboard/teachers/${teacher.id}`}>
            <Card className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary text-primary-foreground text-lg font-bold">
                    {teacher.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-base">{teacher.name}</CardTitle>
                  <p className="text-sm text-muted-foreground font-normal">
                    {teacher.teacherProfile?.specialty || "Sem especialidade"}
                  </p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground mt-2">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    {teacher.email}
                  </div>
                  {teacher.teacherProfile?.hiringDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Contratado em{" "}
                      {format(teacher.teacherProfile.hiringDate, "dd/MM/yyyy", {
                        locale: ptBR,
                      })}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        {teachers.length === 0 && (
          <div className="col-span-full text-center py-12 border border-dashed rounded-lg text-muted-foreground">
            Nenhum professor cadastrado. Clique em &quot;Novo Professor&quot;
            para começar.
          </div>
        )}
      </div>
    </div>
  );
}
