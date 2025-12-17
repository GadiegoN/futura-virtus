import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Users,
  Calendar,
  GraduationCap,
  MoreHorizontal,
  UserPlus,
  ArrowLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getClassDetails(id: string) {
  const classData = await prisma.class.findUnique({
    where: { id },
    include: {
      gradeLevel: true,
      academicYear: true,
      enrollments: {
        include: {
          student: {
            include: {
              user: true,
            },
          },
        },
        orderBy: {
          student: {
            user: {
              name: "asc",
            },
          },
        },
      },
    },
  });

  if (!classData) return null;

  return classData;
}

export default async function ClassDetailsPage(props: PageProps) {
  const params = await props.params;
  const classItem = await getClassDetails(params.id);

  if (!classItem) {
    return notFound();
  }

  const totalStudents = classItem.enrollments.length;
  const capacity = classItem.capacity;
  const occupancyPercentage = (totalStudents / capacity) * 100;
  const isFull = totalStudents >= capacity;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/classes">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Turma {classItem.name}
            <span className="text-sm font-normal text-muted-foreground px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-md border">
              {classItem.code}
            </span>
          </h1>
          <p className="text-muted-foreground flex items-center gap-2 text-sm mt-1">
            <GraduationCap className="w-4 h-4" /> {classItem.gradeLevel.name}
            <span className="mx-2">•</span>
            <Calendar className="w-4 h-4" /> {classItem.academicYear.name}
          </p>
        </div>
        <div className="ml-auto">
          <Button disabled={isFull}>
            <UserPlus className="mr-2 h-4 w-4" />
            {isFull ? "Turma Lotada" : "Matricular Aluno"}
          </Button>
        </div>
      </div>

      <Separator />

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ocupação da Turma
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-2xl font-bold">{totalStudents}</span>
              <span className="text-sm text-muted-foreground">
                de {capacity} vagas
              </span>
            </div>
            <Progress value={occupancyPercentage} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {capacity - totalStudents} vagas disponíveis
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Frequência Média
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">--%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Dados insuficientes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Professor Regente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-medium">Não definido</div>
            <Button variant="link" className="px-0 h-auto text-xs">
              Atribuir professor
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Alunos Matriculados
          </CardTitle>
        </CardHeader>
        <CardContent>
          {classItem.enrollments.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              Nenhum aluno matriculado nesta turma ainda.
            </div>
          ) : (
            <div className="space-y-4">
              {classItem.enrollments.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <Avatar>
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {enrollment.student.user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {enrollment.student.user.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        RA:{" "}
                        <span className="font-mono">
                          {enrollment.student.registrationNumber}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right hidden md:block">
                      <p className="text-xs text-muted-foreground">
                        Matriculado em
                      </p>
                      <p className="text-sm font-medium">
                        {format(new Date(enrollment.createdAt), "dd/MM/yyyy", {
                          locale: ptBR,
                        })}
                      </p>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Ver Perfil</DropdownMenuItem>
                        <DropdownMenuItem>Boletim</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          Remover da Turma
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
