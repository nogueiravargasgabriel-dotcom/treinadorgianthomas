# Como ligar o formulário ao e-mail (Supabase + Brevo)

1. **Brevo** (brevo.com): crie a conta grátis. Em **Senders, Domains & Dedicated IPs > Senders**, adicione seu e-mail como remetente e confirme pelo código recebido.
2. **Brevo > SMTP & API > API Keys**: gere uma API key (começa com `xkeysib-`).
3. **Supabase > SQL Editor > New query**: cole `01_tabela_anamneses.sql` e clique em Run.
4. **Supabase > Edge Functions > Secrets**: crie `BREVO_API_KEY` (a chave) e `REMETENTE_EMAIL` (o e-mail confirmado como remetente).
5. **Supabase > Edge Functions > smart-worker > Code**: cole o código de `functions/enviar-anamnese/index.ts` e faça o deploy. Mantenha **Enforce JWT verification** desligado.
6. O `index.html` já aponta para `https://pbcezsceicwqphcihsgh.supabase.co/functions/v1/smart-worker`.
