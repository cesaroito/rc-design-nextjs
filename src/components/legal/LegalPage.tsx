import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import { displayHeading, textLink } from "@/components/ui/styles";
import Link from "next/link";
import { legalDocuments } from "@/lib/legal-documents";
export function LegalPage({ document, title, locale = "pt" }: {
    document: keyof typeof legalDocuments;
    title: string;
} & LocaleProps) {
    return localizeView((<article className="container-rc py-12 text-(--ink) md:py-20"><div className="max-w-3xl">
      <h1 className={`mb-6 ${displayHeading}`}>{title}</h1>
      <nav aria-label="Documentos jurídicos" className="flex flex-wrap gap-6 mb-10 ">
        <Link className={textLink} href="/privacidade">Privacidade</Link>
        <Link className={textLink} href="/termos">Termos de Uso</Link>
      </nav>
      <div className="space-y-6 leading-relaxed wrap-break-word">
        {legalDocuments[document].map((block, index) => (<section key={index}>
            {block.split("\n").map((line, lineIndex) => /^\d+\. /.test(line)
                ? <h2 key={lineIndex} className="text-xl font-semibold mb-3">{line}</h2>
                : <p key={lineIndex} className="mb-3 last:mb-0">{line}</p>)}
          </section>))}
      </div>
    </div></article>), locale);
}
