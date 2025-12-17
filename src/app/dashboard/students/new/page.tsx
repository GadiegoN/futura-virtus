import { StudentForm } from "@/components/forms/student-form";
import { Separator } from "@/components/ui/separator";

export default function NewStudentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Matricular Novo Aluno</h3>
        <p className="text-sm text-muted-foreground">
          Preencha os dados cadastrais do aluno. O acesso ao portal será gerado
          automaticamente.
        </p>
      </div>
      <Separator />
      <div className="max-w-2xl">
        <StudentForm />
      </div>
    </div>
  );
}
