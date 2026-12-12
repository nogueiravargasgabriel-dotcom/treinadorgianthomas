# Como ligar o formulário ao e-mail (Supabase + Resend)

1. **Resend** (resend.com): crie a conta com o e-mail giancarlothomasfilho@gmail.com e gere uma API Key (API Keys > Create API Key).
2. **Supabase > SQL Editor > New query**: cole `01_tabela_anamneses.sql` e clique em Run.
3. **Supabase > Edge Functions > Secrets**: adicione `RESEND_API_KEY` com a chave do Resend.
4. **Supabase > Edge Functions > Deploy a new function > Via Editor**: nome `enviar-anamnese`, cole `functions/enviar-anamnese/index.ts` e faça o deploy. Depois, em Details, desligue **Enforce JWT verification** e salve.
5. Copie a URL da função (`https://xxxx.supabase.co/functions/v1/enviar-anamnese`) e cole no `index.html`, na linha `const FUNCTION_URL = ...`.
