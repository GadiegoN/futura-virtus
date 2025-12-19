/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { InvoiceStatus, PaymentMethod } from "@prisma/client";
import { auth } from "@/auth";

const invoiceSchema = z.object({
  studentId: z.string().uuid("Selecione um aluno"),
  description: z.string().min(3, "Descrição é obrigatória"),
  amount: z.coerce.number().min(0.01, "O valor deve ser maior que zero"),
  dueDate: z.date(),
});

export async function generateMonthlyFees(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Sem permissão" };

  const adminId = session.user.id;

  const referenceDate = new Date(formData.get("dueDate") as string);
  const amount = Number(formData.get("amount"));
  const description = formData.get("description") as string;
  const classId = formData.get("classId") as string;

  try {
    const whereClause: any = {
      role: "STUDENT",
      isActive: true,
      studentProfile: { isNot: null },
    };

    if (classId && classId !== "all") {
      whereClause.studentProfile.enrollments = {
        some: {
          classId: classId,
          status: "ACTIVE",
        },
      };
    }

    const activeStudents = await prisma.user.findMany({
      where: whereClause,
      select: { studentProfile: { select: { id: true } } },
    });

    if (activeStudents.length === 0)
      return {
        error: "Nenhum aluno encontrado para os critérios selecionados.",
      };

    const invoicesData = activeStudents.map((u) => ({
      studentId: u.studentProfile!.id,
      amount: amount,
      dueDate: referenceDate,
      description: description,
      status: InvoiceStatus.PENDING,
      createdById: adminId,
    }));

    await prisma.invoice.createMany({
      data: invoicesData,
    });

    revalidatePath("/dashboard/financial");
    return { success: true, count: invoicesData.length };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao gerar mensalidades." };
  }
}

export async function createInvoice(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Sessão expirada ou inválida. Faça login novamente." };
  }

  const rawData = {
    studentId: formData.get("studentId"),
    description: formData.get("description"),
    amount: formData.get("amount"),
    dueDate: formData.get("dueDate")
      ? new Date(formData.get("dueDate") as string)
      : undefined,
  };

  const result = invoiceSchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Dados inválidos. Verifique os campos." };
  }

  try {
    await prisma.invoice.create({
      data: {
        studentId: result.data.studentId,
        description: result.data.description,
        amount: result.data.amount,
        dueDate: result.data.dueDate,
        status: InvoiceStatus.PENDING,
        createdById: session.user.id,
      },
    });

    revalidatePath("/dashboard/financial");
    return { success: true };
  } catch (error) {
    console.error("Erro ao criar fatura:", error);
    return { error: "Erro interno ao processar cobrança." };
  }
}

export async function registerPayment(invoiceId: string, amount: number) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Você precisa estar logado para registrar pagamentos." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.payment.create({
        data: {
          invoiceId,
          amountPaid: amount,
          method: PaymentMethod.PIX,
          paymentDate: new Date(),
        },
      });

      await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: InvoiceStatus.PAID },
      });
    });

    revalidatePath("/dashboard/financial");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erro ao registrar pagamento." };
  }
}

export async function cancelInvoice(invoiceId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Não autorizado." };

  try {
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: InvoiceStatus.CANCELLED },
    });
    revalidatePath("/dashboard/financial");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao cancelar." };
  }
}
