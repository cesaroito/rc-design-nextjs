import { localizeView } from "@/lib/i18n/view";
import type { LocaleProps } from "@/lib/i18n/routes";
const steps = [
    { title: "Entender o fluxo", text: "Conversamos sobre a operação, as pessoas envolvidas e o problema que precisa ser resolvido." },
    { title: "Delimitar o piloto", text: "Definimos uma primeira entrega, as integrações necessárias e os critérios para avaliar o resultado." },
    { title: "Validar a entrega", text: "Revisamos o que foi construído com a equipe e combinamos os próximos passos a partir do uso." },
];
export function HowWeStartSection({ locale = "pt", containerClass = "mx-auto max-w-[83rem] px-4 md:px-6" }: LocaleProps & { containerClass?: string } = {}) {
    return localizeView((<section className="py-16 md:py-20 bg-(--page-bg) border-y border-(--line)" aria-labelledby="how-we-start">
      <div className={containerClass}>
        <h2 id="how-we-start" className="font-(family-name:--font-plus-jakarta) font-semibold text-(--ink) text-3xl md:text-4xl mb-4">Como começamos</h2>
        <p className="text-[color:var(--ink-75)] max-w-2xl mb-10">Você não precisa chegar com a solução pronta. Podemos começar por um fluxo e definir o escopo juntos.</p>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (<li key={step.title}>
              <span aria-hidden="true" className="block text-(--accent) text-sm font-semibold mb-3">0{index + 1}</span>
              <h3 className="text-xl text-(--ink) font-semibold mb-3">{step.title}</h3>
              <p className="text-[color:var(--ink-75)] leading-relaxed">{step.text}</p>
            </li>))}
        </ol>
      </div>
    </section>), locale);
}
