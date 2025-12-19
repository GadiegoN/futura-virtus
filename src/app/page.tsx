import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2 font-bold text-xl">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span>Futura Virtus</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/login">
              <Button>Acessar Sistema</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-24 md:py-32 flex flex-col items-center text-center space-y-8">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
            Nova Versão 2.0 Disponível
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight lg:text-6xl max-w-4xl">
            Gestão Escolar <span className="text-primary">Simples</span> e{" "}
            <span className="text-primary">Eficiente</span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl">
            O Futura Virtus simplifica a vida de professores e gestores.
            Lançamento de notas, diários de classe e relatórios em uma única
            plataforma intuitiva.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            <Link href="/login">
              <Button
                size="lg"
                className="w-full sm:w-auto h-12 px-8 text-base"
              >
                Começar Agora <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto h-12 px-8 text-base"
            >
              Saiba Mais
            </Button>
          </div>
        </section>

        {/* Features Grid */}
        <section className="container mx-auto px-4 py-16 border-t bg-slate-50/50 dark:bg-slate-900/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<LayoutDashboard className="h-10 w-10 text-primary" />}
              title="Dashboard Intuitivo"
              description="Tenha uma visão geral da sua escola ou de suas turmas em um painel limpo e organizado."
            />
            <FeatureCard
              icon={<BookOpen className="h-10 w-10 text-primary" />}
              title="Diário Digital"
              description="Esqueça o papel. Lance notas, faltas e conteúdos de aula diretamente pelo sistema."
            />
            <FeatureCard
              icon={<ShieldCheck className="h-10 w-10 text-primary" />}
              title="Segurança Total"
              description="Seus dados protegidos com autenticação moderna e backups automáticos."
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 md:py-0">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row px-4">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            © 2025 Futura Virtus. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link href="#" className="hover:underline">
              Termos
            </Link>
            <Link href="#" className="hover:underline">
              Privacidade
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center text-center p-6 rounded-lg bg-background border shadow-sm hover:shadow-md transition-all">
      <div className="mb-4 p-3 bg-primary/10 rounded-full">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
