/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";

const registerSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

export type RegisterState = {
  errors?: {
    name?: string[];
    email?: string[];
    password?: string[];
  };
  globalError?: string | null;
};

export async function registerFirstUser(
  prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const validatedFields = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      globalError: null,
    };
  }

  const { name, email, password } = validatedFields.data;

  try {
    const userCount = await prisma.user.count();

    if (userCount > 0) {
      return {
        globalError:
          "O sistema já possui um administrador configurado. Por segurança, o cadastro foi bloqueado.",
      };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: UserRole.ADMIN,
      },
    });
  } catch (error: any) {
    console.error("Erro ao registrar admin:", error);
    return {
      globalError:
        "Ocorreu um erro inesperado ao criar o usuário. Tente novamente.",
    };
  }

  redirect("/login");
}
