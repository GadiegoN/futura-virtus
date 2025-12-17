import { prisma } from "@/lib/prisma";
import { DataTable } from "@/components/ui/data-table";
import { columns } from "./_components/columns";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import Link from "next/link";

async function getClasses() {
  const classes = await prisma.class.findMany({
    include: {
      gradeLevel: true,
      academicYear: true,
      _count: {
        select: { enrollments: true },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return classes.map((c) => ({
    id: c.id,
    name: c.name,
    code: c.code,
    series: c.gradeLevel.name,
    year: c.academicYear.name,
    studentsCount: c._count.enrollments,
  }));
}

export default async function ClassesPage() {
  const data = await getClasses();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Turmas</h1>
          <p className="text-muted-foreground">
            Gerenciamento de turmas e enturmação.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/classes/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova Turma
          </Link>
        </Button>
      </div>

      <DataTable columns={columns} data={data} />
    </div>
  );
}
