/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const schoolSchema = z.object({
  name: z.string().min(3, "Nome da escola é obrigatório"),
  cnpj: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

const academicYearSchema = z.object({
  name: z.string().min(4, "Ex: 2026"),
  startDate: z.date(),
  endDate: z.date(),
});

const gradeLevelSchema = z.object({
  name: z.string().min(2, "Ex: 1º Ano Ensino Médio"),
});

export async function updateSchoolInfo(formData: FormData) {
  const rawData = {
    name: formData.get("name"),
    cnpj: formData.get("cnpj"),
    phone: formData.get("phone"),
    address: formData.get("address"),
  };

  const result = schoolSchema.safeParse(rawData);
  if (!result.success) return { error: "Dados inválidos." };

  try {
    const existing = await prisma.school.findFirst();

    if (existing) {
      await prisma.school.update({
        where: { id: existing.id },
        data: result.data,
      });
    } else {
      await prisma.school.create({
        data: result.data,
      });
    }

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao salvar dados da escola." };
  }
}

export async function createAcademicYear(formData: FormData) {
  const rawData = {
    name: formData.get("name"),
    startDate: new Date(formData.get("startDate") as string),
    endDate: new Date(formData.get("endDate") as string),
  };

  const result = academicYearSchema.safeParse(rawData);
  if (!result.success) return { error: "Datas ou nome inválidos." };

  try {
    await prisma.academicYear.create({
      data: {
        ...result.data,
        isActive: false,
      },
    });
    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao criar ano letivo." };
  }
}

export async function toggleAcademicYearStatus(id: string, isActive: boolean) {
  try {
    if (isActive) {
      await prisma.academicYear.updateMany({
        where: { id: { not: id } },
        data: { isActive: false },
      });
    }

    await prisma.academicYear.update({
      where: { id },
      data: { isActive },
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao alterar status." };
  }
}

export async function createGradeLevel(formData: FormData) {
  const name = formData.get("name") as string;

  if (!name || name.length < 2) return { error: "Nome muito curto." };

  try {
    await prisma.gradeLevel.create({ data: { name } });
    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao criar série." };
  }
}
