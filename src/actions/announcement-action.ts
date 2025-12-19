/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";

const announcementSchema = z.object({
  title: z.string().min(3, "O título é muito curto"),
  content: z.string().min(5, "O conteúdo é obrigatório"),
  classId: z.string().optional(),
});

export async function createAnnouncement(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Você precisa estar logado." };
  }

  const rawData = {
    title: formData.get("title"),
    content: formData.get("content"),
    classId: formData.get("classId") || undefined,
  };

  const result = announcementSchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Preencha os campos corretamente." };
  }

  try {
    await prisma.announcement.create({
      data: {
        title: result.data.title,
        content: result.data.content,
        authorId: session.user.id,
        classId: result.data.classId,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/classes/${result.data.classId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erro ao criar comunicado." };
  }
}

export async function deleteAnnouncement(id: string) {
  try {
    await prisma.announcement.delete({ where: { id } });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return { error: "Erro ao excluir." };
  }
}
