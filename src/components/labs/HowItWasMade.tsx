import { sectionHeading } from "@/components/ui/styles";
import type { HowCopy } from "./copy";

export function HowItWasMade({ title, items }: HowCopy) {
  return (
    <section aria-labelledby="how-title" className="border-t border-(--line) bg-(--surface-alt)/40 py-16 md:py-24">
      <div className="container-rc grid gap-10 lg:grid-cols-[1fr_2.4fr] lg:gap-16">
        <h2 id="how-title" className={sectionHeading}>{title}</h2>
        <dl className="grid gap-8 md:grid-cols-3">
          {items.map((item) => (
            <div key={item.title}>
              <dt className="mb-2 text-lg font-semibold">{item.title}</dt>
              <dd className="leading-relaxed text-(--ink-80)">{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
