import { getSubjects } from "@/actions/subject-action";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { SubjectForm } from "@/components/forms/subject-form";

export default async function SubjectsPage() {
  const subjects = await getSubjects();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Disciplinas</h1>
        <p className="text-muted-foreground">
          Cadastre as matérias da grade curricular.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Nova Disciplina</CardTitle>
        </CardHeader>
        <CardContent>
          <SubjectForm />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {subjects.map((subject) => (
          <div
            key={subject.id}
            className="flex items-center p-4 border rounded-lg bg-card text-card-foreground shadow-sm hover:bg-accent/50 transition-colors"
          >
            <div className="p-2 bg-primary/10 rounded-full mr-4">
              <BookOpen className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-medium">{subject.name}</p>
              {subject.code && (
                <p className="text-xs text-muted-foreground">{subject.code}</p>
              )}
            </div>
          </div>
        ))}

        {subjects.length === 0 && (
          <div className="col-span-full py-8 text-center text-muted-foreground border border-dashed rounded-lg">
            Nenhuma disciplina cadastrada.
          </div>
        )}
      </div>
    </div>
  );
}
