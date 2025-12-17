import { z } from "zod";

export const teacherSchema = z.object({
  name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
  email: z.email("E-mail corporativo inválido"),
  specialty: z.string().min(1, "Informe a especialidade (Ex: Matemática)"),
  hiringDate: z.date(),
});

export type TeacherFormValues = z.infer<typeof teacherSchema>;
