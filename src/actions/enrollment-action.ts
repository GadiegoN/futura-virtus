/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function enrollStudent(classId: string, studentId: string) {
  try {
    const classItem = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        _count: { select: { enrollments: true } },
      },
    });

    if (!classItem) throw new Error("Turma não encontrada.");

    if (classItem._count.enrollments >= classItem.capacity) {
      return { error: "A turma está lotada." };
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_classId: {
          studentId,
          classId,
        },
      },
    });

    if (existingEnrollment) {
      return { error: "Este aluno já está matriculado nesta turma." };
    }

    await prisma.enrollment.create({
      data: {
        classId,
        studentId,
        status: "ACTIVE",
      },
    });

    revalidatePath(`/dashboard/classes/${classId}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao realizar matrícula." };
  }
}

export async function unenrollStudent(enrollmentId: string, classId: string) {
  try {
    await prisma.enrollment.delete({ where: { id: enrollmentId } });
    revalidatePath(`/dashboard/classes/${classId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erro ao remover aluno." };
  }
}

export async function deleteExam(examId: string) {
  try {
    await prisma.exam.delete({
      where: { id: examId },
    });

    revalidatePath("/dashboard/grades");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao excluir avaliação." };
  }
}
