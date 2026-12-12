// Supabase Edge Function: smart-worker
// Recebe a ficha do site, salva no banco e envia por e-mail (Brevo)
// para giancarlothomasfilho@gmail.com.
// Segredos necessários: BREVO_API_KEY e REMETENTE_EMAIL (e-mail verificado como remetente no Brevo)
import { createClient } from "npm:@supabase/supabase-js@2";

const DESTINO = "giancarlothomasfilho@gmail.com";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "JSON inválido" }, 400); }

  // Armadilha anti-spam: robôs preenchem o campo escondido
  if (body?._site) return json({ ok: true });

  const nome = String(body?.nome ?? "").trim().slice(0, 200);
  const email = String(body?.email ?? "").trim().slice(0, 200);
  const respostas = Array.isArray(body?.respostas) ? body.respostas.slice(0, 60) : [];
  if (!nome || respostas.length === 0) return json({ error: "Nome e respostas são obrigatórios" }, 400);

  const linhas = respostas.map((r: any) => ({
    pergunta: String(r?.pergunta ?? "").slice(0, 300),
    resposta: String(r?.resposta ?? "").slice(0, 5000) || "Não informado",
  }));

  // 1) Salva no banco (backup)
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: registro, error: dbError } = await supabase
    .from("anamneses")
    .insert({ nome, email: email || null, respostas: linhas })
    .select("id")
    .single();
  if (dbError) console.error("Erro ao salvar:", dbError);

  // 2) Monta o e-mail
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;color:#182226">
      <h2 style="color:#154bba;margin:0 0 4px">Nova ficha de anamnese</h2>
      <p style="margin:0 0 18px;color:#5e6b6e">Enviada por <strong>${esc(nome)}</strong>${email ? ` (${esc(email)})` : ""}</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${linhas.map((l) => `
          <tr>
            <td style="padding:10px;border-bottom:1px solid #d7dfdc;font-weight:bold;vertical-align:top;width:40%">${esc(l.pergunta)}</td>
            <td style="padding:10px;border-bottom:1px solid #d7dfdc;white-space:pre-wrap">${esc(l.resposta)}</td>
          </tr>`).join("")}
      </table>
    </div>`;
  const texto = [`Nova ficha de anamnese — ${nome}`, "", ...linhas.map((l) => `${l.pergunta}: ${l.resposta}`)].join("\n");

  // 3) Envia pelo Brevo
  const apiKey = (Deno.env.get("BREVO_API_KEY") ?? "").trim();
  const remetente = (Deno.env.get("REMETENTE_EMAIL") ?? "").trim();
  if (!apiKey || !remetente) {
    console.error("Faltam os segredos BREVO_API_KEY e/ou REMETENTE_EMAIL");
    return json({ error: "Envio não configurado" }, 500);
  }

  const resp = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Ficha de Anamnese", email: remetente },
      to: [{ email: DESTINO, name: "Gian Thomas" }],
      subject: `Ficha de anamnese — ${nome}`,
      htmlContent: html,
      textContent: texto,
      ...(email ? { replyTo: { email, name: nome } } : {}),
    }),
  });

  if (!resp.ok) {
    console.error("Erro no Brevo:", resp.status, await resp.text());
    return json({ error: "Não foi possível enviar o e-mail" }, 502);
  }

  if (registro?.id) await supabase.from("anamneses").update({ email_enviado: true }).eq("id", registro.id);
  return json({ ok: true });
});
