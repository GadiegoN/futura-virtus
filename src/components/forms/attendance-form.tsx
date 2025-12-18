"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  CalendarIcon,
  CheckCircle2,
  XCircle,
  Save,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { saveAttendance } from "@/actions/attendance-actions";
import { AttendanceStatus } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface Student {
  student: {
    id: string;
    registrationNumber: string;
    user: { name: string };
  };
}

interface AttendanceFormProps {
  classSubjectId: string;
  students: Student[];
  subjectName: string;
  className: string;
}

export function AttendanceForm({
  classSubjectId,
  students,
  subjectName,
  className,
}: AttendanceFormProps) {
  const router = useRouter();
  const [date, setDate] = useState<Date>(new Date());
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [isPending, setIsPending] = useState(false);

  const [attendanceMap, setAttendanceMap] = useState<
    Record<string, AttendanceStatus>
  >(
    students.reduce(
      (acc, curr) => ({ ...acc, [curr.student.id]: "PRESENT" }),
      {}
    )
  );

  function toggleStatus(studentId: string) {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === "PRESENT" ? "ABSENT" : "PRESENT",
    }));
  }

  async function handleSubmit() {
    if (!topic.trim()) {
      toast.error("Informe o conteúdo da aula.");
      return;
    }

    setIsPending(true);

    const payload = {
      classSubjectId,
      date,
      topic,
      description,
      students: Object.entries(attendanceMap).map(([studentId, status]) => ({
        studentId,
        status,
      })),
    };

    const result = await saveAttendance(payload);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Chamada realizada com sucesso!");
      router.push("/dashboard/attendance");
      router.refresh();
    }

    setIsPending(false);
  }

  const presentCount = Object.values(attendanceMap).filter(
    (s) => s === "PRESENT"
  ).length;
  const absentCount = Object.values(attendanceMap).filter(
    (s) => s === "ABSENT"
  ).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{subjectName}</h2>
          <p className="text-muted-foreground">{className} • Nova Aula</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            {presentCount} Presentes
          </Badge>
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200"
          >
            {absentCount} Ausentes
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-4 md:col-span-1">
          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-2">
                <Label>Data da Aula</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? (
                        format(date, "PPP", { locale: ptBR })
                      ) : (
                        <span>Selecione</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(d) => d && setDate(d)}
                      autoFocus
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Conteúdo / Tópico</Label>
                <Input
                  placeholder="Ex: Introdução a Álgebra"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Observações (Opcional)</Label>
                <Textarea
                  placeholder="Dever de casa, ocorrências..."
                  className="resize-none h-24"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={handleSubmit}
            className="w-full"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" /> Salvar Chamada
              </>
            )}
          </Button>
        </div>

        <div className="md:col-span-2 space-y-2">
          <Label>Lista de Presença</Label>
          <Card>
            <CardContent className="p-0 divide-y max-h-150 overflow-y-auto">
              {students.map(({ student }) => {
                const isPresent = attendanceMap[student.id] === "PRESENT";

                return (
                  <div
                    key={student.id}
                    className={cn(
                      "flex items-center justify-between p-4 transition-colors cursor-pointer hover:bg-muted/50",
                      !isPresent &&
                        "bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20"
                    )}
                    onClick={() => toggleStatus(student.id)}
                  >
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarFallback>
                          {student.user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p
                          className={cn(
                            "font-medium",
                            !isPresent && "text-red-700 dark:text-red-400"
                          )}
                        >
                          {student.user.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          RA: {student.registrationNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "text-sm font-medium mr-2",
                          isPresent ? "text-green-600" : "text-red-600"
                        )}
                      >
                        {isPresent ? "Presente" : "Faltou"}
                      </span>
                      {isPresent ? (
                        <CheckCircle2 className="h-6 w-6 text-green-500" />
                      ) : (
                        <XCircle className="h-6 w-6 text-red-500" />
                      )}
                    </div>
                  </div>
                );
              })}

              {students.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  Nenhum aluno matriculado nesta turma.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
