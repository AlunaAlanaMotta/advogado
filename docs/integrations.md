# Integrações

## Supabase

1. Crie um projeto no Supabase.
2. Abra o SQL Editor.
3. Execute o conteúdo de `supabase/migrations/001_create_legal_intakes.sql`.
4. Copie os valores:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

Use a service role key apenas no servidor. Ela não deve ir para componentes client-side.

## Resend

1. Crie uma API key no Resend.
2. Configure um domínio verificado ou use um remetente autorizado em desenvolvimento.
3. Copie o valor:
   - `RESEND_API_KEY`
4. Defina:
   - `LEGAL_INTAKE_FROM_EMAIL`
   - `LEGAL_INTAKE_TO_EMAIL`

## Ambiente local

Crie `.env.local` na raiz do projeto:

```bash
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
LEGAL_INTAKE_FROM_EMAIL="Atendimento <atendimento@seudominio.com>"
LEGAL_INTAKE_TO_EMAIL="advogado@seudominio.com"
ADMIN_USERNAME=
ADMIN_PASSWORD=
```

Depois reinicie o servidor:

```bash
npm run dev
```

O painel fica em `/admin` e usa autenticação básica do navegador com
`ADMIN_USERNAME` e `ADMIN_PASSWORD`.
