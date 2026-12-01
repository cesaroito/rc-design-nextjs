import { translate } from "@/lib/i18n/translate";
import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/utils";
interface ContactSettings {
    email?: string;
    whatsapp?: string;
    whatsappMessage?: string;
}
export function CTASection({ contact, locale = "pt" }: {
    contact?: ContactSettings;
} & LocaleProps) {
    const phone = contact?.whatsapp?.replace(/\D/g, "");
    const hasWhatsApp = phone && phone !== "5511999999999" && phone.length >= 10 && phone.length <= 15;
    const email = contact?.email?.trim() || "dev@rcdesign.com.br";
    return localizeView((<section className="px-4 md:px-6 py-20 md:py-24 text-center bg-[#012C40]">
      <div className="max-w-3xl mx-auto">
        <h2 className="font-(family-name:--font-plus-jakarta) font-semibold text-white text-3xl md:text-5xl leading-tight mb-6">Qual desafio da sua operação precisa de uma solução?</h2>
        <p className="text-white/80 text-lg leading-relaxed mb-10">Conte o contexto, o que já funciona e o que precisa mudar. A partir daí, podemos definir o próximo passo.</p>
        <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
          <Link href="/contato" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-(--surface) text-(--ink) font-semibold rounded-xl hover:bg-(--surface-alt) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            Conte seu desafio <ArrowRight className="w-5 h-5" aria-hidden="true"/>
          </Link>
          {hasWhatsApp && (<a href={whatsappUrl(phone, translate(contact?.whatsappMessage || "Olá! Vim pelo site da Rino e quero conversar sobre um projeto.", locale))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-xl hover:bg-(--surface)/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <MessageCircle className="w-5 h-5" aria-hidden="true"/> Conversar pelo WhatsApp
            </a>)}
        </div>
        <p className="mt-8 text-white/80">Prefere e-mail? <a href={`mailto:${email}`} className="underline underline-offset-4 break-all rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{email}</a></p>
      </div>
    </section>), locale);
}
