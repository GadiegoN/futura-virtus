import { prisma } from "@/lib/prisma";
import { getStudentReportCard } from "@/lib/report-card-service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { PrintButton } from "@/components/common/print-button";

interface PageProps {
  params: Promise<{ studentId: string }>;
}

export default async function ReportCardPage(props: PageProps) {
  const params = await props.params;
  const { studentId } = params;

  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: {
      user: true,
      enrollments: {
        where: { status: "ACTIVE" },
        include: { class: true },
      },
    },
  });

  if (!student || student.enrollments.length === 0) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold">
          Aluno não encontrado ou sem matrícula ativa.
        </h2>
        <Button asChild className="mt-4">
          <Link href="/dashboard/students">Voltar</Link>
        </Button>
      </div>
    );
  }

  const activeClass = student.enrollments[0].class;

  const reportData = await getStudentReportCard(studentId, activeClass.id);

  if (!reportData) return <div>Erro ao gerar boletim.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-6 print:p-0">
      <div className="flex items-center justify-between print:hidden">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/students`}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
          </Link>
        </Button>
        <PrintButton />
      </div>

      <Card className="print:shadow-none print:border-none">
        <CardHeader className="text-center border-b bg-gray-50/50 print:bg-white">
          <div className="flex flex-col items-center gap-2">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl uppercase tracking-widest">
              Boletim Escolar
            </CardTitle>
            <p className="text-muted-foreground">{reportData.academicYear}</p>
          </div>
        </CardHeader>

        <CardContent className="p-8 space-y-8">
          <div className="flex justify-between items-end border p-4 rounded-lg bg-gray-50 print:bg-white print:border-black">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2 border-white shadow-sm print:hidden">
                <AvatarFallback className="text-xl">
                  {student.user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm text-muted-foreground uppercase font-bold">
                  Aluno(a)
                </p>
                <h2 className="text-2xl font-bold">{student.user.name}</h2>
                <p className="text-sm">
                  RA:{" "}
                  <span className="font-mono">
                    {student.registrationNumber}
                  </span>
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground uppercase font-bold">
                Turma
              </p>
              <h2 className="text-xl font-semibold">{activeClass.name}</h2>
              <Badge variant="outline">{activeClass.code}</Badge>
            </div>
          </div>

          <div className="rounded-md border print:border-black overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 print:bg-gray-200 text-gray-900 font-semibold">
                <tr>
                  <th className="px-4 py-3 text-left w-62.5">Disciplina</th>
                  {reportData.terms.map((term) => (
                    <th
                      key={term}
                      className="px-4 py-3 text-center border-l print:border-black"
                    >
                      {term}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center border-l bg-gray-200 print:bg-gray-300 print:border-black">
                    Média Final
                  </th>
                  <th className="px-4 py-3 text-center border-l print:border-black">
                    Faltas
                  </th>
                  <th className="px-4 py-3 text-center border-l print:border-black">
                    % Freq.
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y print:divide-black">
                {reportData.subjects.map((subject, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 print:bg-white">
                    <td className="px-4 py-3 font-medium">
                      {subject.subjectName}
                      <div className="text-[10px] text-muted-foreground font-normal print:hidden">
                        Prof. {subject.teacherName.split(" ")[0]}
                      </div>
                    </td>

                    {reportData.terms.map((term) => {
                      const grade = subject.termGrades[term];
                      return (
                        <td
                          key={term}
                          className="px-4 py-3 text-center border-l print:border-black"
                        >
                          {grade !== null && grade !== undefined ? (
                            <span
                              className={
                                grade < 6 ? "text-red-600 font-bold" : ""
                              }
                            >
                              {grade.toFixed(1)}
                            </span>
                          ) : (
                            <span className="text-gray-300">-</span>
                          )}
                        </td>
                      );
                    })}

                    <td className="px-4 py-3 text-center border-l font-bold bg-gray-50 print:bg-gray-100 print:border-black">
                      {subject.finalAverage !== null ? (
                        <span
                          className={
                            subject.finalAverage < 6
                              ? "text-red-600"
                              : "text-green-700"
                          }
                        >
                          {subject.finalAverage.toFixed(1)}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="px-4 py-3 text-center border-l print:border-black">
                      {subject.totalAbsences}
                    </td>
                    <td className="px-4 py-3 text-center border-l print:border-black">
                      <Badge
                        variant={
                          subject.attendancePercentage < 75
                            ? "destructive"
                            : "secondary"
                        }
                        className="print:border-none print:text-black print:bg-transparent"
                      >
                        {subject.attendancePercentage}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-16 hidden print:flex justify-between px-10">
            <div className="border-t border-black w-64 text-center pt-2 text-sm">
              Assinatura do Responsável
            </div>
            <div className="border-t border-black w-64 text-center pt-2 text-sm">
              Diretoria / Secretaria
            </div>
          </div>

          <div className="text-center text-xs text-muted-foreground pt-4 print:pt-0">
            Documento gerado eletronicamente em{" "}
            {new Date().toLocaleDateString("pt-BR")} via Futura Virtus.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
