import { z } from "zod";

export const classSchema = z.object({
  name: z.string().min(1, "Nome da turma é obrigatório (Ex: Turma A)"),
  gradeLevelId: z.string().min(1, "Selecione uma série"),
  academicYearId: z.string().min(1, "Selecione um ano letivo"),
  limit: z.number().min(1, "O limite deve ser de pelo menos 1 aluno"),
});

export type ClassFormValues = z.infer<typeof classSchema>;
