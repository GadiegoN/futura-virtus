import { getAcademicOptions } from "@/actions/academic-action";
import { ClassForm } from "@/components/forms/class-form";
import { Separator } from "@/components/ui/separator";

export default async function NewClassPage() {
  const { years, grades } = await getAcademicOptions();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h3 className="text-lg font-medium">Nova Turma</h3>
        <p className="text-sm text-muted-foreground">
          Crie uma nova turma e associe a uma série e ano letivo.
        </p>
      </div>
      <Separator />

      <ClassForm years={years} grades={grades} />
    </div>
  );
}
