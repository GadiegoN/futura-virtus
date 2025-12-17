/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { DayOfWeek } from "@prisma/client";

const scheduleSchema = z.object({
  classId: z.uuid(),
  classSubjectId: z.string().uuid("Selecione uma disciplina"),
  dayOfWeek: z.enum(DayOfWeek),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Formato inválido (HH:MM)"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Formato inválido (HH:MM)"),
});

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export async function addSchedule(formData: FormData) {
  const rawData = {
    classId: formData.get("classId"),
    classSubjectId: formData.get("classSubjectId"),
    dayOfWeek: formData.get("dayOfWeek"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
  };

  const result = scheduleSchema.safeParse(rawData);

  if (!result.success) {
    return {
      error: "Dados inválidos. Verifique se todos os campos foram preenchidos.",
    };
  }

  const { classId, classSubjectId, dayOfWeek, startTime, endTime } =
    result.data;
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);

  if (startMin >= endMin) {
    return { error: "O horário final deve ser maior que o inicial." };
  }

  try {
    const conflict = await prisma.classSchedule.findFirst({
      where: {
        classSubject: { classId },
        dayOfWeek,
        OR: [
          {
            AND: [
              { startMinute: { lte: startMin } },
              { endMinute: { gt: startMin } },
            ],
          },
          {
            AND: [
              { startMinute: { lt: endMin } },
              { endMinute: { gte: endMin } },
            ],
          },
          {
            AND: [
              { startMinute: { gte: startMin } },
              { endMinute: { lte: endMin } },
            ],
          },
        ],
      },
    });

    if (conflict) {
      return {
        error:
          "Choque de horário! Já existe uma aula neste intervalo para esta turma.",
      };
    }

    await prisma.classSchedule.create({
      data: {
        classSubjectId,
        dayOfWeek,
        startMinute: startMin,
        endMinute: endMin,
      },
    });

    revalidatePath(`/dashboard/classes/${classId}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao salvar horário." };
  }
}

export async function deleteSchedule(scheduleId: string, classId: string) {
  try {
    await prisma.classSchedule.delete({ where: { id: scheduleId } });
    revalidatePath(`/dashboard/classes/${classId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erro ao excluir." };
  }
}
