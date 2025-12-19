import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FileText, Mail, Calendar, MapPin } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { DisciplinarySection } from "../_components/disciplinary-section";
import { BackButton } from "@/components/common/back-button";

interface PageProps {
  params: Promise<{ studentId: string }>;
}

export default async function StudentDetailsPage(props: PageProps) {
  const params = await props.params;
  const { studentId } = params;

  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: {
      user: true,
      enrollments: {
        include: { class: true },
        orderBy: { createdAt: "desc" },
      },
      disciplinaryRecords: {
        orderBy: { date: "desc" },
      },
      parents: {
        include: { parent: { include: { user: true } } },
      },
    },
  });

  if (!student) return notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton />

          <h1 className="text-2xl font-bold tracking-tight">Perfil do Aluno</h1>
        </div>
        <Button asChild variant="default">
          <Link href={`/dashboard/students/${studentId}/report-card`}>
            <FileText className="mr-2 h-4 w-4" /> Ver Boletim
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6 text-center">
              <Avatar className="h-24 w-24 mx-auto mb-4">
                <AvatarFallback className="text-2xl">
                  {student.user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold">{student.user.name}</h2>
              <p className="text-sm text-muted-foreground mb-4">
                RA: {student.registrationNumber}
              </p>
              <Badge
                variant={student.user.isActive ? "default" : "destructive"}
              >
                {student.user.isActive ? "Ativo" : "Inativo"}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Dados de Contato
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{student.user.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Nasc: {format(student.birthDate, "dd/MM/yyyy")}</span>
              </div>
              {student.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <span>{student.address}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <DisciplinarySection
            studentId={student.id}
            records={student.disciplinaryRecords}
          />

          <Card>
            <CardHeader>
              <CardTitle>Histórico de Matrículas</CardTitle>
            </CardHeader>
            <CardContent>
              {student.enrollments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhuma matrícula.
                </p>
              ) : (
                <div className="divide-y">
                  {student.enrollments.map((enr) => (
                    <div
                      key={enr.id}
                      className="py-3 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-medium">{enr.class.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Código: {enr.class.code}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">{enr.status}</Badge>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {format(enr.createdAt, "dd/MM/yyyy")}
                        </p>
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
