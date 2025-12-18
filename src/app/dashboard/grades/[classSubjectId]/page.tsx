import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getExamFormData } from "@/actions/exam-action";
import { CreateExamDialog } from "@/components/forms/create-exam-dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { GradeEntryTable } from "../_components/grade-entry-table";

interface PageProps {
  params: Promise<{ classSubjectId: string }>;
}

export default async function ManageGradesPage(props: PageProps) {
  const params = await props.params;
  const { classSubjectId } = params;

  const classSubject = await prisma.classSubject.findUnique({
    where: { id: classSubjectId },
    include: {
      subject: true,
      class: {
        include: {
          gradeLevel: true,
        },
      },
    },
  });

  if (!classSubject) return notFound();

  const { terms } = await getExamFormData(classSubjectId);

  const exams = await prisma.exam.findMany({
    where: { classSubjectId },
    include: {
      academicTerm: true,
      results: true,
    },
    orderBy: { date: "desc" },
  });

  const enrollments = await prisma.enrollment.findMany({
    where: { classId: classSubject.classId, status: "ACTIVE" },
    include: { student: { include: { user: true } } },
    orderBy: { student: { user: { name: "asc" } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{classSubject.subject.name}</h1>
          <p className="text-muted-foreground">
            {classSubject.class.gradeLevel.name} • {classSubject.class.name}
          </p>
        </div>
        <CreateExamDialog classSubjectId={classSubjectId} terms={terms} />
      </div>

      <div className="space-y-4">
        {exams.length === 0 ? (
          <div className="text-center py-10 border border-dashed rounded-lg text-muted-foreground">
            Nenhuma avaliação criada. Clique em &ldquo;Nova Avaliação&rdquo;
            para começar.
          </div>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {exams.map((exam) => {
              const studentsWithGrades = enrollments.map((enr) => ({
                studentId: enr.studentId,
                name: enr.student.user.name,
                registrationNumber: enr.student.registrationNumber,
                currentGrade: exam.results.find(
                  (r) => r.studentId === enr.studentId
                )?.grade,
              }));

              return (
                <AccordionItem key={exam.id} value={exam.id}>
                  <AccordionTrigger className="hover:no-underline bg-gray-200 px-10">
                    <div className="flex items-center gap-4 text-left">
                      <span className="font-bold">{exam.title}</span>
                      <Badge variant="secondary">
                        {exam.academicTerm.name}
                      </Badge>
                      <span className="text-sm text-muted-foreground font-normal">
                        {format(exam.date, "dd 'de' MMMM", { locale: ptBR })}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="p-4 bg-gray-200/50 dark:bg-gray-900/10 rounded-b-lg">
                    <GradeEntryTable
                      examId={exam.id}
                      students={studentsWithGrades}
                    />
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}
      </div>
    </div>
  );
}
