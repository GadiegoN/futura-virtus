import { z } from "zod";

export const studentSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),

  email: z.string().email("E-mail inválido").optional().or(z.literal("")),

  birthDate: z.date().refine((date) => date.toString() !== "Invalid Date", {
    message: "Data de nascimento inválida ou obrigatória",
  }),

  address: z.string().optional(),
});

export type StudentFormValues = z.infer<typeof studentSchema>;
