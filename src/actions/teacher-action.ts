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
