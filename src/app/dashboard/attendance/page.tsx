import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, Users } from "lucide-react";
import Link from "next/link";

async function getClassSubjects() {
  return await prisma.classSubject.findMany({
    include: {
      class: {
        include: { gradeLevel: true, academicYear: true },
      },
      subject: true,
      teacher: { include: { user: true } },
      _count: { select: { lessons: true } },
    },
    orderBy: {
      class: { name: "asc" },
    },
  });
}

export default async function AttendancePage() {
  const items = await getClassSubjects();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Diário de Classe</h1>
        <p className="text-muted-foreground">
          Selecione uma disciplina para realizar a chamada.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card
            key={item.id}
            className="hover:border-primary/50 transition-colors"
          >
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge variant="secondary" className="mb-2">
                  {item.class.code}
                </Badge>
                {item.teacher && (
                  <span className="text-xs text-muted-foreground">
                    Prof. {item.teacher.user.name.split(" ")[0]}
                  </span>
                )}
              </div>
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                {item.subject.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  {item.class.gradeLevel.name} • {item.class.name}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    Chamadas realizadas:
                  </div>
                  <span className="font-bold">{item._count.lessons}</span>
                </div>

                <Button className="w-full" asChild>
                  <Link href={`/dashboard/attendance/${item.id}/new`}>
                    Realizar Chamada <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {items.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed rounded-lg">
            Nenhuma disciplina vinculada às turmas. Vá em &ldquo;Turmas&ldquo;
            para configurar a grade curricular.
          </div>
        )}
      </div>
    </div>
  );
}
