import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { SubjectForm } from "@/components/forms/subject-form";
import { DeleteSubjectButton } from "./_components/delete-subject-button";

async function getSubjectsData() {
  return await prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { classSubjects: true } },
    },
  });
}

export default async function SubjectsPage() {
  const subjects = await getSubjectsData();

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
            className="flex items-center justify-between p-4 border rounded-lg bg-card text-card-foreground shadow-sm hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-center">
              <div className="p-2 bg-primary/10 rounded-full mr-4">
                <BookOpen className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="font-medium">{subject.name}</p>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  {subject.code && <span>{subject.code}</span>}
                  <span>• {subject._count.classSubjects} turmas</span>
                </div>
              </div>
            </div>

            <DeleteSubjectButton id={subject.id} name={subject.name} />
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
