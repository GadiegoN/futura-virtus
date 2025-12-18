import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, GraduationCap } from "lucide-react";
import Link from "next/link";

async function getClassSubjects() {
  return await prisma.classSubject.findMany({
    include: {
      class: { include: { gradeLevel: true } },
      subject: true,
      teacher: { include: { user: true } },
      _count: { select: { exams: true } },
    },
    orderBy: { class: { name: "asc" } },
  });
}

export default async function GradesPage() {
  const items = await getClassSubjects();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Notas e Avaliações
        </h1>
        <p className="text-muted-foreground">
          Selecione uma disciplina para lançar notas.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge variant="outline">{item.class.code}</Badge>
              </div>
              <CardTitle className="text-lg flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                {item.subject.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  {item.class.gradeLevel.name} • {item.class.name}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Avaliações criadas:
                  </span>
                  <span className="font-bold">{item._count.exams}</span>
                </div>
                <Button className="w-full" asChild>
                  <Link href={`/dashboard/grades/${item.id}`}>
                    Gerenciar Notas <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
