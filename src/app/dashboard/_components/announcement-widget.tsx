"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, Plus, Trash2, Megaphone } from "lucide-react";
import {
  createAnnouncement,
  deleteAnnouncement,
} from "@/actions/announcement-action";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  author: {
    name: string;
  };
}

interface AnnouncementsWidgetProps {
  announcements: Announcement[];
  // Se passar classId, o aviso será criado para essa turma específica
  classId?: string;
}

export function AnnouncementsWidget({
  announcements,
  classId,
}: AnnouncementsWidgetProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function handleCreate(formData: FormData) {
    setIsPending(true);
    if (classId) formData.append("classId", classId);

    const res = await createAnnouncement(formData);
    setIsPending(false);

    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("Comunicado publicado!");
      setOpen(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja apagar este aviso?")) return;

    const res = await deleteAnnouncement(id);
    if (res?.error) toast.error(res.error);
    else toast.success("Aviso removido.");
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-medium flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-primary" /> Mural de Avisos
        </CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" /> Novo Aviso
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Comunicado</DialogTitle>
            </DialogHeader>
            <form action={handleCreate} className="space-y-4 py-4">
              <div className="space-y-2">
                <Input
                  name="title"
                  placeholder="Título do aviso (Ex: Feriado)"
                  required
                />
              </div>
              <div className="space-y-2">
                <Textarea
                  name="content"
                  placeholder="Digite a mensagem..."
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Publicando..." : "Publicar no Mural"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto pr-2">
        {announcements.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm border border-dashed rounded-lg bg-gray-50/50">
            <Bell className="h-8 w-8 mb-2 opacity-20" />
            Nenhum comunicado recente.
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors group"
              >
                <Avatar className="h-8 w-8 mt-1">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {item.author.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm">{item.title}</p>
                    <span className="text-[10px] text-muted-foreground">
                      {formatDistanceToNow(item.createdAt, {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.content}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-medium text-muted-foreground/70">
                      Por: {item.author.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
