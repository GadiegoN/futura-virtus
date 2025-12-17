/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const assignSchema = z.object({
  classId: z.string().uuid(),
  subjectId: z.string().uuid("Selecione uma disciplina"),
  teacherId: z
    .string()
    .uuid("Selecione um professor")
    .optional()
    .or(z.literal("")),
});

export async function addSubjectToClass(formData: FormData) {
  const rawData = {
    classId: formData.get("classId"),
    subjectId: formData.get("subjectId"),
    teacherId: formData.get("teacherId"),
  };

  const result = assignSchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Dados inválidos. Verifique os campos." };
  }

  const { classId, subjectId, teacherId } = result.data;

  try {
    const exists = await prisma.classSubject.findUnique({
      where: {
        classId_subjectId: {
          classId,
          subjectId,
        },
      },
    });

    if (exists) {
      return { error: "Esta disciplina já foi adicionada a esta turma." };
    }

    await prisma.classSubject.create({
      data: {
        classId,
        subjectId,
        teacherId: teacherId || null,
      },
    });

    revalidatePath(`/dashboard/classes/${classId}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao adicionar disciplina." };
  }
}

export async function removeSubjectFromClass(
  classSubjectId: string,
  classId: string
) {
  try {
    await prisma.classSubject.delete({
      where: { id: classSubjectId },
    });
    revalidatePath(`/dashboard/classes/${classId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erro ao remover." };
  }
}
