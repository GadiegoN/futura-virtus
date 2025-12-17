import { TeacherForm } from "@/components/forms/teacher-form";
import { Separator } from "@/components/ui/separator";

export default function NewTeacherPage() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h3 className="text-lg font-medium">Novo Professor</h3>
        <p className="text-sm text-muted-foreground">
          Cadastre um novo membro do corpo docente.
        </p>
      </div>
      <Separator />

      <TeacherForm />
    </div>
  );
}
