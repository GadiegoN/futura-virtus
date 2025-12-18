import { prisma } from "./prisma";

export interface SubjectReport {
  subjectName: string;
  teacherName: string;
  termGrades: Record<string, number | null>;
  finalAverage: number | null;
  totalLessons: number;
  totalAbsences: number;
  attendancePercentage: number;
}

export async function getStudentReportCard(studentId: string, classId: string) {
  const classData = await prisma.class.findUnique({
    where: { id: classId },
    include: {
      academicYear: { include: { terms: { orderBy: { name: "asc" } } } },
      classSubjects: {
        include: {
          subject: true,
          teacher: { include: { user: true } },
          exams: {
            include: {
              academicTerm: true,
              results: { where: { studentId } },
            },
          },
          lessons: {
            include: {
              attendances: { where: { studentId } },
            },
          },
        },
      },
    },
  });

  if (!classData) return null;

  const report: SubjectReport[] = [];
  const terms = classData.academicYear.terms;

  for (const cs of classData.classSubjects) {
    const termGrades: Record<string, number | null> = {};
    let sumGrades = 0;
    let countGrades = 0;

    for (const term of terms) {
      const examsInTerm = cs.exams.filter((e) => e.academicTermId === term.id);

      if (examsInTerm.length === 0) {
        termGrades[term.name] = null;
        continue;
      }

      const totalTermScore = examsInTerm.reduce((acc, exam) => {
        const result = exam.results[0];
        return acc + (result?.grade || 0);
      }, 0);

      const termAverage = totalTermScore / examsInTerm.length;
      termGrades[term.name] = parseFloat(termAverage.toFixed(1));

      sumGrades += termAverage;
      countGrades++;
    }

    const finalAverage =
      countGrades > 0 ? parseFloat((sumGrades / countGrades).toFixed(1)) : null;

    const totalLessons = cs.lessons.length;
    const totalAbsences = cs.lessons.reduce((acc, lesson) => {
      const att = lesson.attendances[0];
      return acc + (att?.status === "ABSENT" ? 1 : 0);
    }, 0);

    const attendancePercentage =
      totalLessons > 0
        ? Math.round(((totalLessons - totalAbsences) / totalLessons) * 100)
        : 100;

    report.push({
      subjectName: cs.subject.name,
      teacherName: cs.teacher?.user.name || "N/A",
      termGrades,
      finalAverage,
      totalLessons,
      totalAbsences,
      attendancePercentage,
    });
  }

  return {
    studentId,
    className: classData.name,
    academicYear: classData.academicYear.name,
    terms: terms.map((t) => t.name),
    subjects: report,
  };
}
