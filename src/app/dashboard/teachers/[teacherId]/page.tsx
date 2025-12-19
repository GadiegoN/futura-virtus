import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/common/back-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Mail, Calendar, BookOpen, Clock } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { DeleteTeacherButton } from "../_components/delete-teacher-button";

const DAY_MAP: Record<string, string> = {
  MONDAY: "Segunda",
  TUESDAY: "Terça",
  WEDNESDAY: "Quarta",
  THURSDAY: "Quinta",
  FRIDAY: "Sexta",
  SATURDAY: "Sábado",
  SUNDAY: "Domingo",
};

function formatMinutes(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const minutes = (totalMinutes % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

interface PageProps {
  params: Promise<{ teacherId: string }>;
}

export default async function TeacherDetailsPage(props: PageProps) {
  const params = await props.params;
  const { teacherId } = params;

  const teacher = await prisma.user.findUnique({
    where: { id: teacherId },
    include: {
      teacherProfile: {
        include: {
          classSubjects: {
            include: {
              class: true,
              subject: true,
              schedules: true,
            },
          },
        },
      },
    },
  });

  if (!teacher || !teacher.teacherProfile) return notFound();

  const profile = teacher.teacherProfile;
  const classes = profile.classSubjects;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {teacher.name}
            </h1>
            <p className="text-muted-foreground text-sm">Perfil Docente</p>
          </div>
        </div>
        <DeleteTeacherButton userId={teacher.id} />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6 flex flex-col items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarFallback className="text-3xl bg-primary/10 text-primary">
                  {teacher.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <h2 className="font-bold text-lg">{teacher.name}</h2>
              <Badge variant="secondary" className="mt-2">
                {profile.specialty}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Contato e Contrato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{teacher.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>
                  Contratado em: <br />
                  <span className="font-medium">
                    {format(profile.hiringDate, "dd 'de' MMMM 'de' yyyy", {
                      locale: ptBR,
                    })}
                  </span>
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" /> Turmas e Disciplinas Atribuídas
              </CardTitle>
            </CardHeader>
            <CardContent>
              {classes.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground border border-dashed rounded-lg">
                  Este professor ainda não foi vinculado a nenhuma turma.
                  <br />
                  <span className="text-xs">
                    Vá em &quot;Turmas&quot; para adicionar professores.
                  </span>
                </div>
              ) : (
                <div className="space-y-4">
                  {classes.map((item) => (
                    <div
                      key={item.id}
                      className="border rounded-lg p-4 flex flex-col md:flex-row justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline">{item.class.code}</Badge>
                          <span className="font-semibold text-lg">
                            {item.class.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <BookOpen className="h-4 w-4" />
                          <span>
                            Disciplina:{" "}
                            <strong className="text-foreground">
                              {item.subject.name}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">
                          Horários
                        </div>
                        {item.schedules.length === 0 ? (
                          <span className="text-xs text-muted-foreground italic">
                            Sem horário definido
                          </span>
                        ) : (
                          <div className="flex flex-col gap-1 items-end">
                            {item.schedules.map((sch) => (
                              <Badge
                                key={sch.id}
                                variant="secondary"
                                className="flex w-fit items-center gap-1"
                              >
                                <Clock className="h-3 w-3" />
                                {DAY_MAP[sch.dayOfWeek] || sch.dayOfWeek} •{" "}
                                {formatMinutes(sch.startMinute)} -{" "}
                                {formatMinutes(sch.endMinute)}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
