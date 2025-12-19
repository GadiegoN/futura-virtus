import { prisma } from "@/lib/prisma";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, CalendarRange } from "lucide-react";
import { SchoolForm } from "@/components/forms/school-form";
import { AcademicSettings } from "./_components/academic-settings";

export default async function SettingsPage() {
  const [school, years, grades] = await Promise.all([
    prisma.school.findFirst(),
    prisma.academicYear.findMany({ orderBy: { name: "desc" } }),
    prisma.gradeLevel.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground">
          Gerencie os dados fundamentais da instituição.
        </p>
      </div>

      <Tabs defaultValue="school" className="space-y-4">
        <TabsList>
          <TabsTrigger value="school" className="flex items-center gap-2">
            <Building2 className="w-4 h-4" /> Escola
          </TabsTrigger>
          <TabsTrigger value="academic" className="flex items-center gap-2">
            <CalendarRange className="w-4 h-4" /> Acadêmico
          </TabsTrigger>
        </TabsList>

        <TabsContent value="school">
          <SchoolForm initialData={school} />
        </TabsContent>

        <TabsContent value="academic">
          <AcademicSettings years={years} grades={grades} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
