"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const examSchema = z.object({
  classSubjectId: z.uuid(),
  title: z.string().min(3, "Nome da avaliação é obrigatório"),
  date: z.date(),
  academicTermId: z.string().uuid("Selecione o bimestre"),
  maxGrade: z.number().min(1).default(10),
});

const gradeEntrySchema = z.object({
  examId: z.uuid(),
  grades: z.array(
    z.object({
      studentId: z.string().uuid(),
      grade: z.number().min(0).max(10),
    })
  ),
});

async function ensureTerms(academicYearId: string) {
  const count = await prisma.academicTerm.count({ where: { academicYearId } });

  if (count === 0) {
    await prisma.academicTerm.createMany({
      data: [
        {
          name: "1º Bimestre",
          academicYearId,
          startDate: new Date(),
          endDate: new Date(),
        },
        {
          name: "2º Bimestre",
          academicYearId,
          startDate: new Date(),
          endDate: new Date(),
        },
        {
          name: "3º Bimestre",
          academicYearId,
          startDate: new Date(),
          endDate: new Date(),
        },
        {
          name: "4º Bimestre",
          academicYearId,
          startDate: new Date(),
          endDate: new Date(),
        },
      ],
    });
  }
}

export async function createExam(data: z.infer<typeof examSchema>) {
  const result = examSchema.safeParse(data);
  if (!result.success) return { error: "Dados inválidos." };

  try {
    const exam = await prisma.exam.create({
      data: result.data,
    });

    revalidatePath(`/dashboard/grades/${result.data.classSubjectId}`);
    return { success: true, examId: exam.id };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao criar avaliação." };
  }
}

export async function deleteExam(examId: string) {
  try {
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      select: { classSubjectId: true },
    });

    if (!exam) return { error: "Avaliação não encontrada." };

    await prisma.exam.delete({
      where: { id: examId },
    });

    revalidatePath(`/dashboard/grades/${exam.classSubjectId}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao excluir avaliação." };
  }
}

export async function saveGrades(data: z.infer<typeof gradeEntrySchema>) {
  const result = gradeEntrySchema.safeParse(data);
  if (!result.success) return { error: "Notas inválidas (0 a 10)." };

  const { examId, grades } = result.data;

  try {
    await prisma.$transaction(
      grades.map((g) =>
        prisma.gradeResult.upsert({
          where: {
            examId_studentId: {
              examId,
              studentId: g.studentId,
            },
          },
          update: { grade: g.grade },
          create: {
            examId,
            studentId: g.studentId,
            grade: g.grade,
          },
        })
      )
    );

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      select: { classSubjectId: true },
    });

    if (exam) {
      revalidatePath(`/dashboard/grades/${exam.classSubjectId}`);
    }

    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao salvar notas." };
  }
}

export async function getExamFormData(classSubjectId: string) {
  const classSubject = await prisma.classSubject.findUnique({
    where: { id: classSubjectId },
    include: {
      class: true,
    },
  });

  if (!classSubject) throw new Error("Disciplina não encontrada");

  if (!classSubject.class.academicYearId) {
    return { terms: [] };
  }

  await ensureTerms(classSubject.class.academicYearId);

  const terms = await prisma.academicTerm.findMany({
    where: { academicYearId: classSubject.class.academicYearId },
    orderBy: { name: "asc" },
  });

  return { terms };
}
