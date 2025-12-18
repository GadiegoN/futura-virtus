"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  DollarSign,
  Settings,
  BookType,
  BookUser,
  CalendarCheck,
  FileSpreadsheet,
} from "lucide-react";
import { NavItem } from "@/types/nav";

const dashboardItems: NavItem[] = [
  { title: "Visão Geral", href: "/dashboard", icon: LayoutDashboard },
  { title: "Alunos", href: "/dashboard/students", icon: BookUser },
  { title: "Turmas", href: "/dashboard/classes", icon: GraduationCap },
  { title: "Professores", href: "/dashboard/teachers", icon: Users },
  { title: "Disciplinas", href: "/dashboard/subjects", icon: BookType },

  { title: "Frequência", href: "/dashboard/attendance", icon: CalendarCheck },
  { title: "Notas", href: "/dashboard/grades", icon: FileSpreadsheet },

  { title: "Financeiro", href: "/dashboard/financial", icon: DollarSign },
  { title: "Configurações", href: "/dashboard/settings", icon: Settings },
];

export function DashboardNav() {
  const path = usePathname();

  if (!dashboardItems?.length) return null;

  return (
    <nav className="grid items-start gap-2 p-4">
      {dashboardItems.map((item, index) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/dashboard"
            ? path === "/dashboard"
            : path === item.href || path.startsWith(`${item.href}/`);

        return (
          item.href && (
            <Link
              key={index}
              href={item.disabled ? "/" : item.href}
              className={cn(
                buttonVariants({ variant: isActive ? "secondary" : "ghost" }),
                "justify-start text-sm font-medium transition-colors",
                isActive
                  ? "bg-secondary text-secondary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                item.disabled && "cursor-not-allowed opacity-80"
              )}
            >
              <Icon className="mr-2 h-4 w-4" />
              <span>{item.title}</span>
            </Link>
          )
        );
      })}
    </nav>
  );
}
