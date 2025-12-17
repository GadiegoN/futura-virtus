import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { School } from "lucide-react";
import { DashboardNav } from "./_components/dashboard-nav";
import { UserNav } from "./_components/user-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-950">
      <aside className="hidden w-64 flex-col border-r bg-white dark:bg-gray-900 md:flex">
        <div className="flex h-16 items-center border-b px-6">
          <School className="mr-2 h-6 w-6 text-primary" />
          <span className="text-lg font-bold tracking-tight">
            Futura Virtus
          </span>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          <DashboardNav />
        </div>

        <UserNav user={session.user} />
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto p-8 max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
