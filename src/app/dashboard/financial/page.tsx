import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DollarSign,
  TrendingUp,
  AlertCircle,
  MoreHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateInvoiceDialog } from "./_components/create-invoice-dialog";
import { PayButton } from "./_components/pay-button";
import { CancelInvoiceItem } from "./_components/invoice-action";
import { GenerateMonthlyDialog } from "./_components/generate-monthly-dialog";

const STATUS_MAP = {
  PENDING: {
    label: "Pendente",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  PARTIALLY_PAID: {
    label: "Parcial",
    color: "bg-blue-100 text-blue-800 border-blue-200",
  },
  PAID: {
    label: "Pago",
    color: "bg-green-100 text-green-800 border-green-200",
  },
  OVERDUE: {
    label: "Atrasado",
    color: "bg-red-100 text-red-800 border-red-200",
  },
  CANCELLED: {
    label: "Cancelado",
    color: "bg-gray-100 text-gray-800 border-gray-200",
  },
};

export default async function FinancialPage() {
  const students = await prisma.user.findMany({
    where: {
      role: "STUDENT",
      isActive: true,
      studentProfile: { isNot: null },
    },
    include: { studentProfile: true },
    orderBy: { name: "asc" },
  });

  const studentOptions = students.map((u) => ({
    id: u.studentProfile!.id,
    name: u.name,
    ra: u.studentProfile!.registrationNumber,
  }));

  const invoices = await prisma.invoice.findMany({
    include: {
      student: { include: { user: true } },
      createdBy: true,
    },
    orderBy: { dueDate: "desc" },
  });

  const totalReceived = invoices
    .filter((i) => i.status === "PAID")
    .reduce((acc, curr) => acc + Number(curr.amount), 0);

  const totalPending = invoices
    .filter((i) => i.status === "PENDING" || i.status === "OVERDUE")
    .reduce((acc, curr) => acc + Number(curr.amount), 0);

  const classes = await prisma.class.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });

  const classOptions = classes.map((c) => ({
    id: c.id,
    name: `${c.name} (${c.code})`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Financeiro</h1>
        <div className="flex items-center gap-2">
          <GenerateMonthlyDialog classes={classOptions} />
          <CreateInvoiceDialog students={studentOptions} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Receita Realizada
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(totalReceived)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total recebido (Status: PAID)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Previsão de Receita
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(totalPending)}
            </div>
            <p className="text-xs text-muted-foreground">Pendente + Atrasado</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" /> Lançamentos
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              Nenhuma cobrança registrada.
            </div>
          ) : (
            <div className="divide-y">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">
                      {invoice.student.user.name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {invoice.description}
                    </span>
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      <span>
                        Vence: {format(invoice.dueDate, "dd/MM/yyyy")}
                      </span>
                      {invoice.status === "OVERDUE" && (
                        <span className="text-red-600 font-bold">
                          (Vencido)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right hidden md:block">
                      <div className="font-medium">
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(Number(invoice.amount))}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        Criado por: {invoice.createdBy.name.split(" ")[0]}
                      </div>
                    </div>

                    <Badge
                      className={STATUS_MAP[invoice.status].color}
                      variant="outline"
                    >
                      {STATUS_MAP[invoice.status].label}
                    </Badge>

                    <div className="flex items-center gap-1">
                      {(invoice.status === "PENDING" ||
                        invoice.status === "OVERDUE") && (
                        <PayButton
                          invoiceId={invoice.id}
                          amount={Number(invoice.amount)}
                        />
                      )}

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Ver Detalhes</DropdownMenuItem>
                          <DropdownMenuItem>Imprimir Recibo</DropdownMenuItem>

                          {(invoice.status === "PENDING" ||
                            invoice.status === "OVERDUE") && (
                            <CancelInvoiceItem invoiceId={invoice.id} />
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
