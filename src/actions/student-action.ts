/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { prisma } from "@/lib/prisma";
import { studentSchema, StudentFormValues } from "@/schemas/student-schema";
import { UserRole } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function generateSmartRA(): Promise<string> {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let academicYear = currentYear;
  let semester = 1;

  if (currentMonth >= 9) {
    academicYear = currentYear + 1;
    semester = 1;
  } else if (currentMonth >= 6) {
    semester = 2;
  }

  const prefix = `${academicYear}${semester}`;

  const lastStudent = await prisma.studentProfile.findFirst({
    where: {
      registrationNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      registrationNumber: "desc",
    },
  });

  let sequence = 1;

  if (lastStudent) {
    const lastSequenceStr = lastStudent.registrationNumber.substring(5, 9);
    sequence = parseInt(lastSequenceStr) + 1;
  }

  const paddedSequence = sequence.toString().padStart(4, "0");
  const baseRA = `${prefix}${paddedSequence}`;

  const checkDigit = calculateCheckDigit(baseRA);

  return `${baseRA}${checkDigit}`;
}

function calculateCheckDigit(base: string): number {
  let sum = 0;
  let isEven = false;

  for (let n = base.length - 1; n >= 0; n--) {
    let c = parseInt(base.charAt(n), 10);
    if (isEven) {
      c *= 2;
      if (c > 9) c -= 9;
    }
    sum += c;
    isEven = !isEven;
  }

  return (sum * 9) % 10;
}

export async function createStudent(data: StudentFormValues) {
  const result = studentSchema.safeParse(data);

  if (!result.success) {
    return { error: "Dados inválidos." };
  }

  const { name, email, birthDate, address } = result.data;

  try {
    const newRA = await generateSmartRA();

    await prisma.$transaction(async (tx) => {
      if (email) {
        const existingEmail = await tx.user.findUnique({
          where: { email },
        });
        if (existingEmail) {
          throw new Error("Este e-mail já está em uso por outro usuário.");
        }
      }

      const user = await tx.user.create({
        data: {
          name,
          email: email || "",
          role: UserRole.STUDENT,
          isActive: true,
        },
      });

      await tx.studentProfile.create({
        data: {
          userId: user.id,
          registrationNumber: newRA,
          birthDate,
          address,
        },
      });
    });
  } catch (error: any) {
    console.error("Erro técnico ao criar aluno:", error);
    if (error.message.includes("e-mail")) {
      return { error: error.message };
    }
    return { error: "Não foi possível realizar a matrícula. Tente novamente." };
  }

  revalidatePath("/dashboard/students");
  redirect("/dashboard/students");
}
