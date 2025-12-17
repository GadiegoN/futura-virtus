"use client";

import * as React from "react";
import { Check, ChevronsUpDown, UserPlus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { enrollStudent } from "@/actions/enrollment-action";

interface StudentOption {
  id: string;
  label: string;
  value: string;
}

interface EnrollStudentDialogProps {
  classId: string;
  students: StudentOption[];
  disabled?: boolean;
}

export function EnrollStudentDialog({
  classId,
  students,
  disabled,
}: EnrollStudentDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [comboboxOpen, setComboboxOpen] = React.useState(false);
  const [selectedStudentId, setSelectedStudentId] = React.useState("");
  const [isPending, setIsPending] = React.useState(false);

  // Função de salvar
  async function handleEnroll() {
    if (!selectedStudentId) return;

    setIsPending(true);
    const result = await enrollStudent(classId, selectedStudentId);
    setIsPending(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Aluno matriculado com sucesso!");
      setOpen(false);
      setSelectedStudentId("");
    }
  }

  const selectedLabel = students.find((s) => s.id === selectedStudentId)?.label;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={disabled}>
          <UserPlus className="mr-2 h-4 w-4" />
          Matricular Aluno
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle>Matricular Aluno</DialogTitle>
          <DialogDescription>
            Selecione um aluno da lista para vincular a esta turma.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={comboboxOpen}
                className="w-full justify-between"
              >
                {selectedLabel || "Pesquisar aluno..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
              <Command>
                <CommandInput placeholder="Digite nome ou RA..." />
                <CommandList>
                  <CommandEmpty>Nenhum aluno encontrado.</CommandEmpty>
                  <CommandGroup>
                    {students.map((student) => (
                      <CommandItem
                        key={student.id}
                        value={student.label}
                        onSelect={() => {
                          setSelectedStudentId(
                            student.id === selectedStudentId ? "" : student.id
                          );
                          setComboboxOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedStudentId === student.id
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                        {student.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleEnroll}
            disabled={!selectedStudentId || isPending}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirmar Matrícula
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
