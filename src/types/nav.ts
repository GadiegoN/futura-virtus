import { type LucideIcon } from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  disabled?: boolean;
}

export interface SidebarProps {
  items: NavItem[];
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}
