# Como ligar o formulário ao e-mail (Supabase + Gmail)

1. **Google**: na sua conta Gmail, ative a verificação em duas etapas e crie uma senha de app em https://myaccount.google.com/apppasswords
2. **Supabase > SQL Editor > New query**: cole `01_tabela_anamneses.sql` e clique em Run.
3. **Supabase > Edge Functions > Secrets**: crie `GMAIL_USER` (seu endereço Gmail) e `GMAIL_APP_PASSWORD` (a senha de app de 16 letras).
4. **Supabase > Edge Functions > smart-worker > Code**: substitua o código pelo de `functions/enviar-anamnese/index.ts` e faça o deploy. Mantenha **Enforce JWT verification** desligado.
5. O `index.html` já aponta para `https://pbcezsceicwqphcihsgh.supabase.co/functions/v1/smart-worker`.
