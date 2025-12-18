import { prisma } from "@/lib/prisma";
import { DataTable } from "@/components/ui/data-table";
import { columns } from "./_components/columns";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { UserRole } from "@prisma/client";
import { StudentListDTO } from "@/types/students";

async function getStudents(): Promise<StudentListDTO[]> {
  const students = await prisma.user.findMany({
    where: {
      role: UserRole.STUDENT,
    },
    include: {
      studentProfile: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return students.map((s) => ({
    id: s.id,
    name: s.name,
    email: s.email,
    status: s.isActive,
    createdAt: s.createdAt,
    registrationNumber: s.studentProfile?.registrationNumber || null,
    studentProfile: s.studentProfile ? { id: s.studentProfile.id } : null,
  }));
}

export default async function StudentsPage() {
  const data = await getStudents();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Alunos</h1>
          <p className="text-muted-foreground">
            Gerencie as matrículas e dados dos estudantes.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/students/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Novo Aluno
          </Link>
        </Button>
      </div>

      <DataTable columns={columns} data={data} />
    </div>
  );
}
