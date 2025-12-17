/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { prisma } from "@/lib/prisma";
import { classSchema, ClassFormValues } from "@/schemas/class-schema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function ensureAcademicDefaults() {
  const currentYear = new Date().getFullYear();
  const yearsToEnsure = [currentYear.toString(), (currentYear + 1).toString()];

  for (const yearName of yearsToEnsure) {
    const exists = await prisma.academicYear.findUnique({
      where: { name: yearName },
    });

    if (!exists) {
      await prisma.academicYear.create({
        data: {
          name: yearName,
          startDate: new Date(`${yearName}-02-01`),
          endDate: new Date(`${yearName}-12-15`),
          isActive: yearName === currentYear.toString(),
        },
      });
    }
  }

  const count = await prisma.gradeLevel.count();
  if (count === 0) {
    const grades = [
      "1º Ano Fundamental",
      "2º Ano Fundamental",
      "3º Ano Fundamental",
      "4º Ano Fundamental",
      "5º Ano Fundamental",
      "6º Ano Fundamental",
      "7º Ano Fundamental",
      "8º Ano Fundamental",
      "9º Ano Fundamental",
      "1º Ano Médio",
      "2º Ano Médio",
      "3º Ano Médio",
    ];
    await prisma.gradeLevel.createMany({
      data: grades.map((name) => ({ name })),
    });
  }
}

export async function getAcademicOptions() {
  await ensureAcademicDefaults();

  const [years, grades] = await Promise.all([
    prisma.academicYear.findMany({ orderBy: { name: "desc" } }),
    prisma.gradeLevel.findMany({ orderBy: { name: "asc" } }),
  ]);

  return { years, grades };
}

export async function createClass(data: ClassFormValues) {
  const result = classSchema.safeParse(data);

  if (!result.success) {
    return { error: "Dados inválidos." };
  }

  const { name, gradeLevelId, academicYearId, limit } = result.data;

  try {
    const year = await prisma.academicYear.findUnique({
      where: { id: academicYearId },
    });
    const grade = await prisma.gradeLevel.findUnique({
      where: { id: gradeLevelId },
    });

    if (!year || !grade) throw new Error("Dados acadêmicos não encontrados");

    const gradeCode = grade.name
      .replace(/\s/g, "")
      .substring(0, 4)
      .toUpperCase();
    const uniqueCode = `${year.name}-${gradeCode}-${name.toUpperCase()}`;

    await prisma.class.create({
      data: {
        name,
        code: uniqueCode,
        academicYearId,
        gradeLevelId,
        capacity: limit,
      },
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === "P2002") {
      return { error: "Já existe uma turma com este código." };
    }
    return { error: "Erro ao criar turma." };
  }

  revalidatePath("/dashboard/classes");
  redirect("/dashboard/classes");
}
