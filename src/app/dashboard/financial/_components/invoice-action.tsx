"use client";

import { cancelInvoice } from "@/actions/financial-action";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function CancelInvoiceItem({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();

  async function handleCancel() {
    if (!confirm("Tem certeza que deseja cancelar esta cobrança?")) return;

    const res = await cancelInvoice(invoiceId);

    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("Fatura cancelada.");
      router.refresh();
    }
  }

  return (
    <DropdownMenuItem
      onClick={(e) => {
        e.preventDefault();
        handleCancel();
      }}
      className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
    >
      Cancelar Fatura
    </DropdownMenuItem>
  );
}
