import Image from "next/image";
import Link from "next/link";
import { ClosingCta } from "@/components/layout/ClosingCta";
import { card, lead, sectionHeading, textLink } from "@/components/ui/styles";
import type { SanityImage } from "@/lib/catalog/covers";
import type { LocaleProps } from "@/lib/i18n/routes";
import { translate } from "@/lib/i18n/translate";
import { localizeView } from "@/lib/i18n/view";

interface TeamMember {
  _id: string;
  name: string;
  role: string;
  bio?: string;
  expertise?: string[];
  linkedIn?: string;
  github?: string;
  photo?: SanityImage;
}

const values = [
  {
    title: "Escuta antes do código",
    description: "Entendemos o problema a fundo antes de propor qualquer solução tecnológica.",
  },
  {
    title: "Entrega com autonomia",
    description: "Combinamos a documentação, os acessos e a transferência de conhecimento necessários para a continuidade do projeto.",
  },
  {
    title: "Tecnologia com propósito",
    description: "Escolhemos as ferramentas a partir do processo, das integrações e das restrições de cada projeto.",
  },
  {
    title: "Iteração contínua",
    description: "Definimos uma primeira entrega, avaliamos o uso com a equipe e ajustamos os próximos passos.",
  },
];
function Member({ member, locale = "pt" }: { member: TeamMember } & LocaleProps) {
  const profiles = [{ url: member.linkedIn, label: "LinkedIn" }, { url: member.github, label: "GitHub" }].filter(({ url }) => url);
  return localizeView((
    <li className={`overflow-hidden max-lg:sm:grid max-lg:sm:grid-cols-[2fr_3fr] ${card}`}>
      {member.photo?.asset?.url && (
        <div className="relative aspect-square bg-(--surface-alt) max-lg:sm:aspect-auto max-lg:sm:min-h-72 lg:aspect-[4/3]">
          <Image src={member.photo.asset.url} alt={member.photo.alt ?? member.name} fill sizes="(min-width: 1024px) 45vw, (min-width: 640px) 40vw, 100vw" className="object-cover object-[50%_25%]" />
        </div>
      )}
      <div className="p-6 md:p-8">
        <h3 className="text-xl font-semibold">{member.name}</h3>
        <p className="mb-4 text-(--accent)">{member.role}</p>
        {member.bio && <p className="mb-4 leading-relaxed text-(--ink-80)">{member.bio}</p>}
        {!!member.expertise?.length && <p className="text-sm text-(--ink-75)">{member.expertise.map((skill) => translate(skill, locale)).join(" · ")}</p>}
        {profiles.length > 0 && (
          <p className="mt-4 flex gap-5">{profiles.map(({ url, label }) => <a key={label} href={url} target="_blank" rel="noopener noreferrer" className={textLink}>{label}</a>)}</p>
        )}
      </div>
    </li>
  ), locale);
}

export function AboutPageContent({ team, locale = "pt" }: { team: TeamMember[] } & LocaleProps) {
  return localizeView((
    <>
      <section className="container-rc grid gap-8 py-16 md:py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-16" aria-labelledby="mission-title">
        <h2 id="mission-title" className={sectionHeading}>Tecnologia que resolve problemas reais</h2>
        <div className={`space-y-5 ${lead}`}>
          <p>A Rino desenvolve software, organiza dados e conecta processos. Nosso ponto de partida é entender como a operação funciona hoje e qual problema precisa ser resolvido.</p>
          <p>A partir desse contexto, definimos uma primeira entrega com escopo, responsabilidades e critérios de avaliação. Os cases e produtos mostram diferentes aplicações desse trabalho.</p>
          <p className="flex flex-wrap gap-x-7 gap-y-3 text-base">
            <Link href="/projetos" className={textLink}>Ver cases</Link>
            <Link href="/produtos" className={textLink}>Conhecer produtos</Link>
          </p>
        </div>
      </section>

      {team.length > 0 && (
        <section className="border-y border-(--line) bg-(--surface-alt)/40 py-16 md:py-24" aria-labelledby="team-title">
          <div className="container-rc">
            <h2 id="team-title" className={`mb-10 ${sectionHeading}`}>Quem faz acontecer</h2>
            <ul className="grid gap-6 lg:grid-cols-2">{team.map((member) => <Member key={member._id} member={member} locale={locale} />)}</ul>
          </div>
        </section>
      )}

      <section className="container-rc grid gap-8 py-16 md:py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-16" aria-labelledby="values-title">
        <h2 id="values-title" className={sectionHeading}>Como trabalhamos</h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {values.map(({ title, description }) => (
            <div key={title}>
              <dt className="mb-2 text-xl font-semibold">{title}</dt>
              <dd className="leading-relaxed text-(--ink-80)">{description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ClosingCta locale={locale} title="Vamos construir algo juntos?" text="Conte o contexto da sua operação para conversarmos sobre uma primeira entrega." button="Falar com a equipe" />
    </>
  ), locale);
}
