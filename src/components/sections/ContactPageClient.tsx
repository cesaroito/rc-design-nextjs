"use client";
import { translate } from "@/lib/i18n/translate";
import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, MessageCircle, Mail, MapPin, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { whatsappUrl } from "@/lib/utils";
interface SiteSettings {
    contact?: {
        email?: string;
        whatsapp?: string;
        whatsappMessage?: string;
        city?: string;
    };
    social?: {
        linkedin?: string;
        github?: string;
    };
}
type Status = "idle" | "loading" | "success" | "error";
const emptyForm = { name: "", email: "", company: "", message: "", website: "" };
const inputClass = "w-full px-4 py-3 border border-[#00708C]/30 rounded-xl text-(--ink) bg-(--surface) focus:outline-2 focus:outline-offset-2 focus:outline-[#00708C]";
export function ContactPageClient({ settings, showPrivacyNotice = false, locale = "pt" }: {
    settings?: SiteSettings | null;
    showPrivacyNotice?: boolean;
} & LocaleProps) {
    const [form, setForm] = useState(emptyForm);
    const [status, setStatus] = useState<Status>("idle");
    const [error, setError] = useState("");
    const submitting = useRef(false);
    const feedbackRef = useRef<HTMLDivElement>(null);
    const nameRef = useRef<HTMLInputElement>(null);
    const resetFocus = useRef(false);
    const email = settings?.contact?.email?.trim() || "dev@rcdesign.com.br";
    const phone = settings?.contact?.whatsapp?.replace(/\D/g, "");
    const hasWhatsApp = phone && phone !== "5511999999999" && phone.length >= 10 && phone.length <= 15;
    useEffect(() => {
        if (status === "success" || status === "error")
            feedbackRef.current?.focus();
        if (status === "idle" && resetFocus.current) {
            nameRef.current?.focus();
            resetFocus.current = false;
        }
    }, [status]);
    function update(field: keyof typeof emptyForm, value: string) {
        setForm((previous) => ({ ...previous, [field]: value }));
    }
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submitting.current)
            return;
        if (!form.name.trim() || !form.message.trim()) {
            setError("Preencha seu nome e descreva o desafio.");
            setStatus("error");
            return;
        }
        submitting.current = true;
        setStatus("loading");
        setError("");
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ locale, name: form.name.trim(), email: form.email.trim(), company: form.company.trim(), message: form.message.trim(), website: form.website }),
            });
            const result = await response.json().catch(() => null);
            if (!response.ok || result?.success !== true) {
                throw new Error(typeof result?.message === "string" ? result.message : "Não foi possível confirmar o envio. Tente novamente ou fale conosco por e-mail.");
            }
            setStatus("success");
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Não foi possível enviar. Tente novamente ou fale conosco por e-mail.");
            setStatus("error");
        }
        finally {
            submitting.current = false;
        }
    }
    return localizeView((<div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 min-w-0">
          {status === "success" ? (<div ref={feedbackRef} tabIndex={-1} role="status" className="rounded-2xl bg-(--page-bg) border border-[#00708C]/15 p-8 focus:outline-2 focus:outline-[#00708C]">
              <CheckCircle2 className="w-10 h-10 text-(--accent) mb-4" aria-hidden="true"/>
              <h2 className="text-2xl text-(--ink) font-semibold mb-4">Recebemos sua mensagem.</h2>
              <p className="text-[color:var(--ink-75)] leading-relaxed mb-6">Nossa equipe vai analisar o contexto e entrar em contato para combinar os próximos passos.</p>
              <button type="button" onClick={() => { resetFocus.current = true; setForm(emptyForm); setError(""); setStatus("idle"); }} className="text-(--accent) font-semibold underline underline-offset-4 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">Enviar outra mensagem</button>
            </div>) : (<form onSubmit={handleSubmit} aria-busy={status === "loading"}>
              <h2 className="text-2xl text-(--ink) font-semibold mb-3">Conte seu desafio</h2>
              <p className="text-[color:var(--ink-75)] mb-8">Não precisa ter o escopo fechado. Descreva o contexto e o que gostaria de melhorar. Os campos obrigatórios estão indicados.</p>
              <fieldset disabled={status === "loading"} className="space-y-6">
                <legend className="sr-only">Seus dados e o desafio</legend>
                <div>
                  <label htmlFor="contact-name" className="block text-(--ink) font-medium mb-2">Nome (obrigatório)</label>
                  <input ref={nameRef} id="contact-name" name="name" type="text" autoComplete="name" required maxLength={120} value={form.name} onChange={(event) => update("name", event.target.value)} className={inputClass}/>
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-(--ink) font-medium mb-2">E-mail (obrigatório)</label>
                  <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={(event) => update("email", event.target.value)} className={inputClass}/>
                </div>
                <div>
                  <label htmlFor="contact-company" className="block text-(--ink) font-medium mb-2">Empresa (opcional)</label>
                  <input id="contact-company" name="company" type="text" autoComplete="organization" maxLength={160} value={form.company} onChange={(event) => update("company", event.target.value)} className={inputClass}/>
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-(--ink) font-medium mb-2">Qual desafio você quer resolver? (obrigatório)</label>
                  <p id="contact-message-hint" className="text-sm text-[color:var(--ink-75)] mb-2">Conte como funciona hoje e o que precisa mudar. Até 5.000 caracteres.</p>
                  <textarea id="contact-message" name="message" aria-describedby="contact-message-hint" required maxLength={5000} rows={6} value={form.message} onChange={(event) => update("message", event.target.value)} className={`${inputClass} resize-y`}/>
                </div>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => update("website", event.target.value)}/>
                </div>
                {showPrivacyNotice && <p className="text-sm leading-relaxed text-(--ink)">
                  Usamos os dados informados para responder à sua solicitação, entender sua demanda e preparar uma proposta quando solicitada. Seu contato não será incluído em campanhas comerciais. Consulte a <Link href="/privacidade" className="text-(--accent) underline underline-offset-4">Política de Privacidade</Link>.
                </p>}
                <button type="submit" className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#012C40] text-white font-semibold rounded-xl hover:bg-[#00708C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C] disabled:opacity-60">
                  {status === "loading" ? "Enviando…" : "Enviar mensagem"}<ArrowRight className="w-4 h-4" aria-hidden="true"/>
                </button>
              </fieldset>
              {status === "loading" && <p role="status" className="mt-4 text-(--accent)">Aguarde a confirmação do envio.</p>}
              {status === "error" && <div ref={feedbackRef} role="alert" tabIndex={-1} className="mt-6 p-4 rounded-xl border border-red-300 bg-red-50 text-red-800 focus:outline-2 focus:outline-red-800">{error}</div>}
            </form>)}
        </div>
        <aside className="min-w-0" aria-labelledby="contact-alternatives">
          <h2 id="contact-alternatives" className="text-xl text-(--ink) font-semibold mb-6">Outras formas de conversar</h2>
          <a href={`mailto:${email}`} className="flex items-center gap-3 p-4 rounded-xl bg-(--page-bg) text-(--accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00708C]"><Mail className="w-5 h-5 shrink-0" aria-hidden="true"/><span className="break-all">{email}</span></a>
          {hasWhatsApp && <a href={whatsappUrl(phone, translate(settings?.contact?.whatsappMessage || "Olá! Vim pelo site da Rino e quero conversar sobre um projeto.", locale))} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-3 p-4 rounded-xl bg-(--page-bg) text-(--accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00708C]"><MessageCircle className="w-5 h-5" aria-hidden="true"/>WhatsApp</a>}
          {settings?.contact?.city && <p className="mt-6 flex items-center gap-3 text-(--ink)"><MapPin className="w-5 h-5 shrink-0" aria-hidden="true"/>{settings.contact.city}</p>}
        </aside>
      </div>
    </div>), locale);
}
