"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
  size?: "default" | "sm" | "lg" | "icon" | "icon-sm" | "icon-lg";
}

export function BackButton({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: ButtonProps) {
  const router = useRouter();

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={() => router.back()}
      {...props}
    >
      <ArrowLeft className="h-4 w-4" />
      <span className="sr-only">Voltar</span>
    </Button>
  );
}
