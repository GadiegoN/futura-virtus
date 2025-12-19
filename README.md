# Futura Virtus 🎓

Sistema moderno de gestão escolar focado em eficiência para professores e administradores. Construído com as tecnologias mais recentes do ecossistema React.

![Status do Projeto](https://img.shields.io/badge/status-em_desenvolvimento-orange)
![Next.js](https://img.shields.io/badge/Nextjs-16-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/TailwindCSS-v4-cyan)

## 🚀 Tecnologias

O projeto utiliza uma stack robusta e performática:

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router & Server Actions)
- **Linguagem:** TypeScript
- **Estilização:** [TailwindCSS v4](https://tailwindcss.com/) & [Shadcn/UI](https://ui.shadcn.com/)
- **Banco de Dados:** PostgreSQL
- **ORM:** [Prisma](https://www.prisma.io/)
- **Autenticação:** [NextAuth.js v5](https://authjs.dev/) (Auth.js)
- **Validação:** Zod & React Hook Form
- **UI Components:** Radix UI, Lucide React, Sonner (Toasts)

## ✨ Funcionalidades Principais

- **Autenticação Segura:** Login protegido com middleware (Proxy) e gestão de sessões via JWT.
- **Gestão de Turmas e Disciplinas:** Organização hierárquica da escola.
- **Lançamento de Notas:**
  - Interface ágil com salvamento automático (`onBlur`) e em lote.
  - Criação dinâmica de avaliações e provas.
  - Cálculo automático de médias por bimestre.
- **Dashboard Interativo:** Visão clara para professores e coordenadores.

## 🛠️ Como Rodar o Projeto

### Pré-requisitos

- Node.js (v20+)
- pnpm
- Docker (opcional, para rodar o banco localmente)

### Passo a passo

1. **Clone o repositório:**

```bash
    git clone [https://github.com/gadiegon/futura-virtus.git](https://github.com/gadiegon/futura-virtus.git)
    cd futura-virtus
```

2. **Instale as dependências:**

```bash
    pnpm install
```

3. **Configure as Variáveis de Ambiente:**
   Crie um arquivo `.env` na raiz baseado no exemplo abaixo:

```env
    # Conexão com o Banco (PostgreSQL)
    DATABASE_URL="postgresql://user:password@localhost:5432/futuravirtus?schema=public"

    # Segredo para Autenticação (Gere um com: openssl rand -base64 32)
    AUTH_SECRET="seu-segredo-super-secreto"

    # URL da Aplicação
    NEXTAUTH_URL="http://localhost:3000"
```

4. **Configure o Banco de Dados:**

```bash
    pnpm prisma generate
    pnpm prisma migrate dev --name init
```

5. **Rode o projeto:**

```bash
    pnpm dev
```

Acesse `http://localhost:3000`.

## 📂 Estrutura de Pastas Importantes

```text
src/
├── actions/       # Server Actions (Lógica de Backend/Mutations)
├── app/           # Rotas do Next.js (App Router)
├── components/    # Componentes React Reutilizáveis
│   ├── ui/        # Componentes base do Shadcn (Button, Input, etc)
│   └── forms/     # Formulários complexos
│   └── common/
├── lib/           # Configurações de libs (Prisma, Utils)
└── types/         # Definições de tipos TypeScript globais
```

## 📝 Notas de Desenvolvimento

- **Proxy vs Middleware:** Este projeto utiliza a convenção de `proxy.ts` (introduzida no Next.js 16) para interceptação de requisições e proteção de rotas.
- **Server Components:** A maior parte da busca de dados é feita diretamente nos Server Components para performance máxima.
