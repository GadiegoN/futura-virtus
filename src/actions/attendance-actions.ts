"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AttendanceStatus } from "@prisma/client";

const attendanceSchema = z.object({
  classSubjectId: z.string().uuid(),
  date: z.date(),
  topic: z.string().min(3, "Informe o conteúdo da aula"),
  description: z.string().optional(),
  students: z.array(
    z.object({
      studentId: z.string().uuid(),
      status: z.enum(AttendanceStatus),
    })
  ),
});

export type AttendanceFormValues = z.infer<typeof attendanceSchema>;

export async function saveAttendance(data: AttendanceFormValues) {
  const result = attendanceSchema.safeParse(data);

  if (!result.success) {
    return { error: "Dados inválidos." };
  }

  const { classSubjectId, date, topic, description, students } = result.data;

  try {
    await prisma.$transaction(async (tx) => {
      const lesson = await tx.lesson.create({
        data: {
          classSubjectId,
          date,
          topic,
          description,
        },
      });

      if (students.length > 0) {
        await tx.attendance.createMany({
          data: students.map((s) => ({
            lessonId: lesson.id,
            studentId: s.studentId,
            status: s.status,
          })),
        });
      }
    });

    revalidatePath(`/dashboard/attendance`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao salvar chamada." };
  }
}

export async function getStudentsForAttendance(classSubjectId: string) {
  const classSubject = await prisma.classSubject.findUnique({
    where: { id: classSubjectId },
    select: { classId: true },
  });

  if (!classSubject) return [];

  return await prisma.enrollment.findMany({
    where: {
      classId: classSubject.classId,
      status: "ACTIVE",
    },
    include: {
      student: {
        include: { user: true },
      },
    },
    orderBy: {
      student: { user: { name: "asc" } },
    },
  });
}
