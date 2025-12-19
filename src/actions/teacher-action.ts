/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { prisma } from "@/lib/prisma";
import { teacherSchema, TeacherFormValues } from "@/schemas/teacher-schema";
import { UserRole } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createTeacher(data: TeacherFormValues) {
  const result = teacherSchema.safeParse(data);

  if (!result.success) {
    return { error: "Dados inválidos." };
  }

  const { name, email, specialty, hiringDate } = result.data;

  try {
    await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({ where: { email } });
      if (existingUser) {
        throw new Error("Já existe um usuário com este e-mail.");
      }

      const user = await tx.user.create({
        data: {
          name,
          email,
          role: UserRole.TEACHER,
          isActive: true,
        },
      });

      await tx.teacherProfile.create({
        data: {
          userId: user.id,
          specialty,
          hiringDate,
        },
      });
    });
  } catch (error: any) {
    console.error(error);
    return { error: error.message || "Erro ao cadastrar professor." };
  }

  revalidatePath("/dashboard/teachers");
  redirect("/dashboard/teachers");
}

export async function deleteTeacher(userId: string) {
  try {
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { userId },
      include: { classSubjects: true },
    });

    if (teacherProfile && teacherProfile.classSubjects.length > 0) {
      return {
        error: "Não é possível excluir: Professor vinculado a turmas ativas.",
      };
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    revalidatePath("/dashboard/teachers");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao remover professor." };
  }
}
