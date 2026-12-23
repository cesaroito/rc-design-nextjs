import { ArrowUp } from "lucide-react";
import { track } from "@/lib/analytics";
import { card, lead, sectionHeading, textLink } from "@/components/ui/styles";
import type { GuideCopy } from "./guide-copy";
import { GuideFigure } from "./GuideFigure";

export interface Trial {
  title: string;
  text: string;
  onTry: () => void;
}

const subheading = "text-xl font-semibold tracking-tight md:text-2xl";

// Volta ao mapa para mostrar o resultado, sem animação para quem prefere menos movimento.
function showMap() {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("lab-stage")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
}

export function LabGuide({ copy, trials }: { copy: GuideCopy; trials: Trial[] }) {
  return (
    <section aria-labelledby="guide-title" className="border-t border-(--line) bg-(--surface-alt)/40 py-16 md:py-24">
      <div className="container-rc space-y-16">
        <div>
          <h2 id="guide-title" className={`mb-4 ${sectionHeading}`}>{copy.title}</h2>
          <p className={`mb-10 max-w-3xl ${lead}`}>{copy.text}</p>
          <ul className="grid gap-5 md:grid-cols-3">
            {copy.reading.map(({ figure, title, text }) => (
              <li key={title} className={`p-5 ${card}`}>
                <GuideFigure figure={figure} />
                <h3 className="mb-2 text-lg font-semibold">{title}</h3>
                <p className="leading-relaxed text-(--ink-80)">{text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={`mb-2 ${subheading}`}>{copy.trialsTitle}</h3>
          <p className="mb-6 text-(--ink-80)">{copy.trialsText}</p>
          <ol className="grid gap-x-8 gap-y-8 md:grid-cols-3">
            {trials.map(({ title, text, onTry }, index) => (
              <li key={title} className="flex flex-col items-start border-t border-(--line) pt-5">
                <span aria-hidden="true" className="mb-2 font-mono text-sm text-(--ink-75)">{index + 1}</span>
                <h4 className="mb-2 text-lg font-semibold">{title}</h4>
                <p className="mb-4 leading-relaxed text-(--ink-80)">{text}</p>
                <button type="button" onClick={() => { onTry(); showMap(); track("lab_question", { question: title }); }} className={`mt-auto ${textLink}`}>
                  {copy.trialButton}<span className="sr-only">: {title}</span> <ArrowUp className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <h3 className={`mb-2 ${subheading}`}>{copy.usesTitle}</h3>
            <p className="mb-6 text-(--ink-80)">{copy.usesText}</p>
            <table className="w-full text-left max-sm:block">
              <thead className="max-sm:sr-only">
                <tr className="text-sm text-(--ink-75)">{copy.usesHeader.map((label) => <th key={label} scope="col" className="pr-4 pb-3 font-normal">{label}</th>)}</tr>
              </thead>
              <tbody className="max-sm:block">
                {copy.uses.map(([business, height, answer]) => (
                  <tr key={business} className="border-t border-(--line) align-top max-sm:block max-sm:py-4">
                    <th scope="row" className="pr-4 font-semibold max-sm:block sm:py-4">{business}</th>
                    <td className="pr-4 text-(--ink-80) max-sm:block sm:py-4">{height}</td>
                    <td className="max-sm:block sm:py-4">{answer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className={`mb-5 ${subheading}`}>{copy.careTitle}</h3>
            <ul className="space-y-4">
              {copy.care.map((text) => <li key={text} className="border-l-2 border-(--data-outreach) pl-4 leading-relaxed text-(--ink-80)">{text}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
