"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { registerPayment } from "@/actions/financial-action";

interface PayButtonProps {
  invoiceId: string;
  amount: number;
}

export function PayButton({ invoiceId, amount }: PayButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handlePay() {
    setIsLoading(true);
    const result = await registerPayment(invoiceId, amount);
    setIsLoading(false);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Pagamento registrado!");
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handlePay}
      disabled={isLoading}
      title="Marcar como Pago"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      ) : (
        <CheckCircle2 className="h-4 w-4 text-green-600 hover:scale-110 transition-transform" />
      )}
    </Button>
  );
}
