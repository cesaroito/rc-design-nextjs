import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
import Link from "next/link";
import { legalDocuments } from "@/lib/legal-documents";
export function LegalPage({ document, title, locale = "pt" }: {
    document: keyof typeof legalDocuments;
    title: string;
} & LocaleProps) {
    return localizeView((<article className="mx-auto max-w-4xl px-4 py-12 md:px-6 text-(--ink)">
      <h1 className="text-3xl md:text-5xl font-semibold mb-6">{title}</h1>
      <nav aria-label="Documentos jurídicos" className="flex flex-wrap gap-6 mb-10 text-(--accent) underline underline-offset-4">
        <Link href="/privacidade">Privacidade</Link>
        <Link href="/termos">Termos de Uso</Link>
      </nav>
      <div className="space-y-6 leading-relaxed wrap-break-word">
        {legalDocuments[document].map((block, index) => (<section key={index}>
            {block.split("\n").map((line, lineIndex) => /^\d+\. /.test(line)
                ? <h2 key={lineIndex} className="text-xl font-semibold mb-3">{line}</h2>
                : <p key={lineIndex} className="mb-3 last:mb-0">{line}</p>)}
          </section>))}
      </div>
    </article>), locale);
}
