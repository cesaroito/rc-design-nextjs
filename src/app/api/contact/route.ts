import { translate } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/routes";
import { type NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createRateLimiter } from "@/lib/rate-limit";

const ONE_HOUR = 60 * 60 * 1000;
const allowSender = createRateLimiter({ limit: 3, windowMs: ONE_HOUR });
const allowConfirmation = createRateLimiter({ limit: 30, windowMs: ONE_HOUR });

const projectTypeLabels: Record<string, string> = {
  "projeto-personalizado": "Projeto personalizado",
  "analise-dados": "Análise de dados",
  "painel-cliente": "Painel para clientes",
  "game-corporativo": "Game corporativo",
  "ia-negocios": "IA para o negócio",
  "produto-pronto": "Produto pronto (SaaS)",
  outro: "Outro",
};

const budgetLabels: Record<string, string> = {
  "ate-10k": "Até R$ 10.000",
  "10k-30k": "R$ 10.000 – R$ 30.000",
  "30k-100k": "R$ 30.000 – R$ 100.000",
  "acima-100k": "Acima de R$ 100.000",
  "nao-definido": "Ainda não definido",
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export async function POST(req: NextRequest) {
  let locale: Locale = "pt";
  try {
    const isHomologacao = process.env.RINO_HOMOLOGACAO === "1";
    const from = process.env.CONTACT_FROM_EMAIL?.trim();
    const to = process.env.CONTACT_TO_EMAIL?.trim();
    if (!process.env.RESEND_API_KEY?.trim() || (isHomologacao && (!from || !to))) {
      console.error("[contact] Missing email configuration");
      return NextResponse.json({ message: translate("Formulário temporariamente indisponível", locale) }, { status: 503 });
    }
    const resend = new Resend(process.env.RESEND_API_KEY);
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: translate("Dados inválidos", locale) }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: translate("Dados inválidos", locale) }, { status: 400 });
    }
    const fields = body as Record<string, unknown>;
    if (fields.locale !== undefined && !["pt", "pt-BR", "en"].includes(String(fields.locale))) return NextResponse.json({message:"Invalid language"}, {status:400});
    locale = fields.locale === "en" ? "en" : "pt";
    // Campo invisível para pessoas: só robôs o preenchem.
    if (fields.website) return NextResponse.json({ success: true });
    const { name, email: inputEmail, company = "", projectType = "", budget = "", message } = fields;
    const email = typeof inputEmail === "string" ? inputEmail.trim() : inputEmail;

    if (
      typeof name !== "string" || !name.trim() || name.length > 120 ||
      typeof email !== "string" || email.length > 254 ||
      typeof projectType !== "string" || (projectType !== "" && !Object.hasOwn(projectTypeLabels, projectType)) ||
      typeof company !== "string" || company.length > 160 ||
      typeof budget !== "string" || (budget && !Object.hasOwn(budgetLabels, budget)) ||
      typeof message !== "string" || !message.trim() || message.length > 5000
    ) {
      return NextResponse.json(
        { message: translate("Confira os campos do formulário", locale) },
        { status: 400 },
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ message: translate("E-mail inválido", locale) }, { status: 400 });
    }

    if (isHomologacao && email.trim().toLowerCase() !== to?.toLowerCase()) {
      return NextResponse.json({ message: translate("Use o e-mail configurado para testes", locale) }, { status: 400 });
    }

    if (!allowSender(email.toLowerCase())) {
      return NextResponse.json({ message: translate("Você já enviou algumas mensagens. Tente novamente mais tarde ou fale conosco por e-mail.", locale) }, { status: 429 });
    }

    const fromEmail = from || "Rino <dev@rcdesign.com.br>";
    const toEmail = to || "dev@rcdesign.com.br";
    const safeName = escapeHtml(name.trim());
    const safeEmail = escapeHtml(email);
    const safeCompany = escapeHtml(company);
    const safeMessage = escapeHtml(message);
    const projectTypeLabel = projectType ? projectTypeLabels[projectType] : "Contato pelo site";
    const budgetLabel = budget ? budgetLabels[budget] : "";

    // Email interno para a Rino
    const internalDelivery = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: `[Rino] Novo contato: ${projectTypeLabel} — ${name.trim().replace(/[\r\n]/g, " ")}`,
      html: `
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;background:#f8fafb;margin:0;padding:0;">
  <div style="max-width:600px;margin:0 auto;padding:32px 16px;">
    <div style="background:#012C40;border-radius:12px;padding:24px;margin-bottom:24px;">
      <h1 style="color:#fff;font-size:20px;margin:0 0 4px;">Novo contato recebido</h1>
      <p style="color:rgba(255,255,255,0.6);font-size:14px;margin:0;">Rino · Site institucional</p>
    </div>
    <div style="background:#fff;border:1px solid rgba(0,112,140,0.12);border-radius:12px;padding:24px;margin-bottom:16px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:10px 0;color:rgba(1,44,64,0.5);width:140px;">Nome</td><td style="padding:10px 0;color:#012C40;font-weight:600;">${safeName}</td></tr>
        <tr style="border-top:1px solid rgba(0,112,140,0.08);"><td style="padding:10px 0;color:rgba(1,44,64,0.5);">E-mail</td><td style="padding:10px 0;"><a href="mailto:${safeEmail}" style="color:#00708C;">${safeEmail}</a></td></tr>
        ${company ? `<tr style="border-top:1px solid rgba(0,112,140,0.08);"><td style="padding:10px 0;color:rgba(1,44,64,0.5);">Empresa</td><td style="padding:10px 0;color:#012C40;">${safeCompany}</td></tr>` : ""}
        <tr style="border-top:1px solid rgba(0,112,140,0.08);"><td style="padding:10px 0;color:rgba(1,44,64,0.5);">Tipo</td><td style="padding:10px 0;color:#012C40;">${projectTypeLabel}</td></tr>
        ${budget ? `<tr style="border-top:1px solid rgba(0,112,140,0.08);"><td style="padding:10px 0;color:rgba(1,44,64,0.5);">Investimento</td><td style="padding:10px 0;color:#012C40;">${budgetLabel}</td></tr>` : ""}
        ${message ? `<tr style="border-top:1px solid rgba(0,112,140,0.08);"><td style="padding:10px 0;color:rgba(1,44,64,0.5);">Mensagem</td><td style="padding:10px 0;color:#012C40;white-space:pre-wrap;">${safeMessage}</td></tr>` : ""}
      </table>
    </div>
    <div style="text-align:center;padding:16px;">
      <a href="mailto:${safeEmail}" style="display:inline-block;background:#00708C;color:#fff;text-decoration:none;padding:12px 24px;border-radius:10px;font-size:14px;font-weight:600;">Responder agora</a>
    </div>
    <p style="text-align:center;font-size:12px;color:rgba(1,44,64,0.4);margin-top:16px;">Rino · rcdesign.com.br</p>
  </div>
</body>
</html>`,
    });
    if (internalDelivery.error) {
      throw new Error(`Resend: ${internalDelivery.error.message}`);
    }

    // Acima do limite, o contato continua chegando; só a confirmação deixa de ser enviada.
    if (!allowConfirmation("all")) return NextResponse.json({ success: true });

    // Email de confirmação para o cliente
    try {
      const confirmationDelivery = await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: locale === "en" ? "We received your message — Rino" : "Recebemos seu contato — Rino",
      html: `
<!DOCTYPE html>
<html lang="${locale === "en" ? "en" : "pt-BR"}">
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;background:#f8fafb;margin:0;padding:0;">
  <div style="max-width:600px;margin:0 auto;padding:32px 16px;">
    <div style="background:#012C40;border-radius:12px;padding:24px;margin-bottom:24px;text-align:center;">
      <h1 style="color:#fff;font-size:20px;margin:0 0 4px;">${locale === "en" ? "Message received!" : "Mensagem recebida!"}</h1>
      <p style="color:rgba(255,255,255,0.6);font-size:14px;margin:0;">Rino</p>
    </div>
    <div style="background:#fff;border:1px solid rgba(0,112,140,0.12);border-radius:12px;padding:24px;margin-bottom:16px;">
      <p style="color:#012C40;font-size:15px;margin:0 0 12px;">${locale === "en" ? "Hello" : "Olá"}, ${escapeHtml(name.trim().split(/\s+/)[0])}!</p>
      <p style="color:rgba(1,44,64,0.7);font-size:14px;line-height:1.7;margin:0 0 12px;">${locale === "en" ? "We have received your message. Our team will review the context and get in touch to agree on the next steps." : "Recebemos sua mensagem. Nossa equipe vai analisar o contexto e entrar em contato para combinar os próximos passos."}</p>
    </div>
    <div style="text-align:center;padding:16px;">
      <a href="https://rcdesign.com.br${locale === "en" ? "/en" : ""}" style="display:inline-block;background:#00708C;color:#fff;text-decoration:none;padding:12px 24px;border-radius:10px;font-size:14px;font-weight:600;">${locale === "en" ? "Visit the website" : "Visitar o site"}</a>
    </div>
    <p style="text-align:center;font-size:12px;color:rgba(1,44,64,0.4);margin-top:16px;">Rino · rcdesign.com.br</p>
  </div>
</body>
</html>`,
    });
      if (confirmationDelivery.error) {
        console.error("[contact] Confirmation email failed");
      }
    } catch {
      // O contato principal já foi aceito. Não induzir reenvio do lead.
      console.error("[contact] Confirmation email failed");
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error("[contact] Error:", errorMessage);
    return NextResponse.json({ message: translate("Não foi possível enviar sua mensagem", locale) }, { status: 500 });
  }
}
