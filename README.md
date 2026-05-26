# Advogado

Base Next.js limpa para iniciar o desenvolvimento do projeto.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase
- Resend

## Ambiente

Crie um `.env.local` baseado em `.env.example`:

```bash
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
LEGAL_INTAKE_FROM_EMAIL="Atendimento <atendimento@seudominio.com>"
LEGAL_INTAKE_TO_EMAIL="advogado@seudominio.com"
```

## Banco de dados

A migration inicial está em:

```bash
supabase/migrations/001_create_legal_intakes.sql
```
