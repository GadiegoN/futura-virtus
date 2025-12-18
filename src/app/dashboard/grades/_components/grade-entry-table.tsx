/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveGrades } from "@/actions/exam-action";
import { Card, CardContent } from "@/components/ui/card";

interface StudentGrade {
  studentId: string;
  name: string;
  registrationNumber: string;
  currentGrade?: number; // Nota que já existe no banco
}

interface GradeEntryTableProps {
  examId: string;
  students: StudentGrade[];
}

export function GradeEntryTable({ examId, students }: GradeEntryTableProps) {
  const [isPending, setIsPending] = useState(false);

  const [grades, setGrades] = useState<Record<string, string>>(
    students.reduce(
      (acc, curr) => ({
        ...acc,
        [curr.studentId]: curr.currentGrade?.toString() || "",
      }),
      {}
    )
  );

  function handleGradeChange(studentId: string, value: string) {
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      const num = parseFloat(value);
      if (num > 10) return;
      setGrades((prev) => ({ ...prev, [studentId]: value }));
    }
  }

  async function handleSave() {
    setIsPending(true);

    const payload = {
      examId,
      grades: Object.entries(grades)
        .filter(([_, value]) => value !== "")
        .map(([studentId, value]) => ({
          studentId,
          grade: parseFloat(value),
        })),
    };

    const result = await saveGrades(payload);
    setIsPending(false);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Notas salvas com sucesso!");
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {students.map((student) => (
              <div
                key={student.studentId}
                className="flex items-center justify-between p-4"
              >
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{student.name}</p>
                    <p className="text-xs text-muted-foreground">
                      RA: {student.registrationNumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    className="w-20 text-center font-mono"
                    placeholder="0.0"
                    value={grades[student.studentId] || ""}
                    onChange={(e) =>
                      handleGradeChange(student.studentId, e.target.value)
                    }
                  />
                  <span className="text-sm text-muted-foreground">/ 10</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button size="lg" onClick={handleSave} disabled={isPending}>
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Salvar Notas
        </Button>
      </div>
    </div>
  );
}
