/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const subjectSchema = z.object({
  name: z.string().min(2, "Nome da matéria é obrigatório"),
  code: z.string().optional(),
});

export async function createSubject(formData: FormData) {
  const name = formData.get("name") as string;
  const code = formData.get("code") as string;

  const result = subjectSchema.safeParse({ name, code });

  if (!result.success) {
    return { error: "Nome inválido." };
  }

  try {
    await prisma.subject.create({
      data: {
        name: result.data.name,
        code: result.data.code ? result.data.code.toUpperCase() : undefined,
      },
    });

    revalidatePath("/dashboard/subjects");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao criar matéria." };
  }
}

export async function getSubjects() {
  return await prisma.subject.findMany({
    orderBy: { name: "asc" },
  });
}

export async function deleteSubject(id: string) {
  try {
    const isUsed = await prisma.classSubject.findFirst({
      where: { subjectId: id },
    });

    if (isUsed) {
      return { error: "Não é possível excluir: Disciplina em uso por turmas." };
    }

    await prisma.subject.delete({
      where: { id },
    });

    revalidatePath("/dashboard/subjects");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao excluir disciplina." };
  }
}
