/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import {
  Users,
  Calendar,
  GraduationCap,
  MoreHorizontal,
  ArrowLeft,
  BookOpen,
  Trash2,
  CalendarClock,
} from "lucide-react";
import { UserRole } from "@prisma/client";
import Link from "next/link";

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
import { EnrollStudentDialog } from "../_components/enroll-student-dialog";
import { AddSubjectDialog } from "../_components/add-subject-dialog";
import { Badge } from "@/components/ui/badge";
import { AddScheduleDialog } from "../_components/add-schedule-dialog";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getClassData(id: string) {
  const classItem = await prisma.class.findUnique({
    where: { id },
    include: {
      gradeLevel: true,
      academicYear: true,
      classSubjects: {
        include: {
          subject: true,
          teacher: { include: { user: true } },
          schedules: true,
        },
      },
      enrollments: {
        include: {
          student: { include: { user: true } },
        },
        orderBy: { student: { user: { name: "asc" } } },
      },
    },
  });

  if (!classItem) return null;

  const [allSubjects, allTeachers] = await Promise.all([
    prisma.subject.findMany({ orderBy: { name: "asc" } }),
    prisma.teacherProfile.findMany({
      include: { user: true },
      orderBy: { user: { name: "asc" } },
    }),
  ]);

  return { classItem, allSubjects, allTeachers };
}

async function getAvailableStudents() {
  const students = await prisma.user.findMany({
    where: { role: UserRole.STUDENT, isActive: true },
    include: { studentProfile: true },
    orderBy: { name: "asc" },
  });

  return students
    .map((s) => ({
      id: s.studentProfile?.id || "",
      value: s.studentProfile?.id || "",
      label: `${s.name} (RA: ${s.studentProfile?.registrationNumber || "N/A"})`,
    }))
    .filter((s) => s.id !== "");
}

export default async function ClassDetailsPage(props: PageProps) {
  const params = await props.params;

  const data = await getClassData(params.id);
  const availableStudents = await getAvailableStudents();

  if (!data) return notFound();

  const { classItem, allSubjects, allTeachers } = data;

  const teacherOptions = allTeachers.map((t) => ({
    id: t.id,
    name: t.user.name,
  }));

  const totalStudents = classItem.enrollments.length;
  const capacity = classItem.capacity;
  const isFull = totalStudents >= capacity;
  const occupancyPercentage = (totalStudents / capacity) * 100;

  const scheduleOptions = classItem.classSubjects.map((cs) => ({
    id: cs.id,
    name: cs.subject.name,
  }));

  const DAYS_ORDER = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ];
  const DAYS_LABEL: any = {
    MONDAY: "Seg",
    TUESDAY: "Ter",
    WEDNESDAY: "Qua",
    THURSDAY: "Qui",
    FRIDAY: "Sex",
    SATURDAY: "Sáb",
  };

  const allSchedules = classItem.classSubjects.flatMap((cs) =>
    cs.schedules.map((sch) => ({
      ...sch,
      subjectName: cs.subject.name,
      teacherName: cs.teacher?.user.name,
    }))
  );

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
            {classItem.name}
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
          <EnrollStudentDialog
            classId={classItem.id}
            students={availableStudents}
            disabled={isFull}
          />
        </div>
      </div>

      <Separator />

      <div className="grid gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ocupação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-2xl font-bold">{totalStudents}</span>
              <span className="text-sm text-muted-foreground">
                de {capacity}
              </span>
            </div>
            <Progress value={occupancyPercentage} className="h-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> Grade Curricular
            </h3>
            <AddSubjectDialog
              classId={classItem.id}
              subjects={allSubjects}
              teachers={teacherOptions}
            />
          </div>

          <Card>
            <CardContent className="p-0">
              {classItem.classSubjects.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground text-sm">
                  Nenhuma disciplina adicionada.
                </div>
              ) : (
                <div className="divide-y">
                  {classItem.classSubjects.map((cs) => (
                    <div
                      key={cs.id}
                      className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <div>
                        <p className="font-medium">{cs.subject.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Prof:{" "}
                          {cs.teacher?.user.name || (
                            <span className="text-orange-600">
                              Não atribuído
                            </span>
                          )}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex items-center justify-between pt-4">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <CalendarClock className="w-5 h-5" /> Horário das Aulas
            </h3>
            <AddScheduleDialog
              classId={classItem.id}
              classSubjects={scheduleOptions}
            />
          </div>

          <Card>
            <CardContent className="p-4">
              {allSchedules.length === 0 ? (
                <div className="text-center text-muted-foreground text-sm py-4">
                  Nenhuma aula agendada.
                </div>
              ) : (
                <div className="space-y-4">
                  {DAYS_ORDER.map((day) => {
                    const daySchedules = allSchedules
                      .filter((s) => s.dayOfWeek === day)
                      .sort((a, b) => a.startMinute - b.startMinute);

                    if (daySchedules.length === 0) return null;

                    return (
                      <div
                        key={day}
                        className="border-b last:border-0 pb-3 last:pb-0"
                      >
                        <p className="text-xs font-bold text-muted-foreground uppercase mb-2">
                          {DAYS_LABEL[day]}
                        </p>
                        <div className="space-y-2">
                          {daySchedules.map((sch) => {
                            const start = `${Math.floor(sch.startMinute / 60)
                              .toString()
                              .padStart(2, "0")}:${(sch.startMinute % 60)
                              .toString()
                              .padStart(2, "0")}`;
                            const end = `${Math.floor(sch.endMinute / 60)
                              .toString()
                              .padStart(2, "0")}:${(sch.endMinute % 60)
                              .toString()
                              .padStart(2, "0")}`;

                            return (
                              <div
                                key={sch.id}
                                className="flex items-center justify-between text-sm bg-gray-50 dark:bg-gray-800/50 p-2 rounded border"
                              >
                                <div className="flex items-center gap-2">
                                  <Badge
                                    variant="outline"
                                    className="font-mono text-xs"
                                  >
                                    {start} - {end}
                                  </Badge>
                                  <span className="font-medium">
                                    {sch.subjectName}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <Users className="w-5 h-5" /> Alunos
            </h3>
          </div>
          <Card>
            <CardContent className="p-0">
              {classItem.enrollments.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground text-sm">
                  Nenhum aluno matriculado.
                </div>
              ) : (
                <div className="divide-y max-h-100 overflow-y-auto">
                  {classItem.enrollments.map((enrollment) => (
                    <div
                      key={enrollment.id}
                      className="p-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {enrollment.student.user.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">
                            {enrollment.student.user.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground font-mono">
                            {enrollment.student.registrationNumber}
                          </p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/dashboard/students/${enrollment.student.id}`}
                            >
                              Ver Perfil
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
