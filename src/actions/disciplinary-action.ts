/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { SeverityLevel } from "@prisma/client";

const disciplinarySchema = z.object({
  studentId: z.uuid(),
  description: z.string().min(3, "Descrição obrigatória"),
  date: z.date(),
  severity: z.enum(SeverityLevel),
});

export async function createDisciplinaryRecord(formData: FormData) {
  const session = await auth();
  if (!session?.user) return { error: "Não autorizado." };

  const rawData = {
    studentId: formData.get("studentId"),
    description: formData.get("description"),
    date: new Date(formData.get("date") as string),
    severity: formData.get("severity"),
  };

  const result = disciplinarySchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Dados inválidos." };
  }

  try {
    await prisma.disciplinaryRecord.create({
      data: result.data,
    });

    revalidatePath(`/dashboard/students/${result.data.studentId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erro ao registrar ocorrência." };
  }
}

export async function deleteDisciplinaryRecord(id: string, studentId: string) {
  try {
    await prisma.disciplinaryRecord.delete({ where: { id } });
    revalidatePath(`/dashboard/students/${studentId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erro ao remover registro." };
  }
}
