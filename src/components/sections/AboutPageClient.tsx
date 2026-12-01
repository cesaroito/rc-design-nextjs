import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface TeamMember {
  _id: string;
  name: string;
  role: string;
  bio?: string;
  expertise?: string[];
  linkedIn?: string;
  github?: string;
  photo?: {
    asset: { url: string };
    alt?: string;
  };
}

interface AboutPageClientProps {
  team: TeamMember[];
}

const values = [
  {
    title: "Escuta antes do código",
    description:
      "Entendemos o problema a fundo antes de propor qualquer solução tecnológica.",
  },
  {
    title: "Entrega com autonomia",
    description:
      "Combinamos a documentação, os acessos e a transferência de conhecimento necessários para a continuidade do projeto.",
  },
  {
    title: "Tecnologia com propósito",
    description:
      "Escolhemos as ferramentas a partir do processo, das integrações e das restrições de cada projeto.",
  },
  {
    title: "Iteração contínua",
    description:
      "Definimos uma primeira entrega, avaliamos o uso com a equipe e ajustamos os próximos passos.",
  },
];

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <div className="bg-white border border-[rgba(0,112,140,0.12)] rounded-2xl p-6 hover:border-[#00708C] hover:shadow-xl transition-all duration-300">
      {/* Avatar */}
      <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-linear-to-br from-[#00708C] to-[#012C40] flex items-center justify-center mb-5 shadow-md">
        {member.photo?.asset?.url ? (
          <Image
            src={member.photo.asset.url}
            alt={member.photo.alt ?? member.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <span className="text-white font-bold text-2xl font-(family-name:--font-plus-jakarta)">
            {member.name.charAt(0)}
          </span>
        )}
      </div>

      {/* Info */}
      <h3 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-xl mb-1">
        {member.name}
      </h3>
      <div className="text-sm font-medium text-[#00708C] mb-3 font-(family-name:--font-dm-sans)">
        {member.role}
      </div>

      {member.bio && (
        <p className="text-sm text-[rgba(1,44,64,0.65)] leading-relaxed mb-4 font-(family-name:--font-dm-sans)">
          {member.bio}
        </p>
      )}

      {/* Expertise */}
      {member.expertise && member.expertise.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-5">
          {member.expertise.map((skill) => (
            <span
              key={skill}
              className="text-xs px-2.5 py-1 rounded-full bg-[rgba(0,112,140,0.06)] border border-[rgba(0,112,140,0.12)] text-[#00708C] font-medium font-(family-name:--font-dm-sans)"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Links sociais */}
      <div className="flex gap-3 pt-4 border-t border-[rgba(0,112,140,0.08)]">
        {member.linkedIn ? (
          <a
            href={member.linkedIn}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-[rgba(1,44,64,0.5)] hover:text-[#00708C] transition-colors font-(family-name:--font-dm-sans)"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            LinkedIn
          </a>
        ) : null}
        {member.github ? (
          <a
            href={member.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-[rgba(1,44,64,0.5)] hover:text-[#00708C] transition-colors font-(family-name:--font-dm-sans)"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            GitHub
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function AboutPageClient({ team }: AboutPageClientProps) {
  const members = team;

  return (
    <div>
      {/* Missão */}
      <div className="px-4 md:px-6 py-16 md:py-20 border-b border-[rgba(0,112,140,0.08)] bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-xs font-semibold text-[#00708C] uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
              Nossa missão
            </div>
            <h2 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-4xl leading-tight mb-6">
              Tecnologia que resolve problemas reais
            </h2>
            <p className="text-[rgba(1,44,64,0.65)] leading-relaxed mb-4 font-(family-name:--font-dm-sans)">
              A Rino desenvolve software, organiza dados e conecta processos.
              Nosso ponto de partida é entender como a operação funciona hoje
              e qual problema precisa ser resolvido.
            </p>
            <p className="text-[rgba(1,44,64,0.65)] leading-relaxed font-(family-name:--font-dm-sans)">
              A partir desse contexto, definimos uma primeira entrega com escopo,
              responsabilidades e critérios de avaliação. Os cases e produtos
              mostram diferentes aplicações desse trabalho.
            </p>
          </div>

          <aside className="rounded-2xl border border-[#00708C]/15 bg-[#f8fafb] p-8" aria-labelledby="about-work">
            <h2 id="about-work" className="text-2xl font-semibold text-[#012C40] mb-4">Conheça nosso trabalho</h2>
            <p className="text-[#012C40]/80 leading-relaxed mb-6">Veja os projetos e produtos para entender onde essas soluções se aplicam. Para discutir um contexto diferente, conte seu desafio à equipe.</p>
            <div className="flex flex-wrap gap-6">
              <Link href="/projetos" className="text-[#00708C] font-semibold underline underline-offset-4 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">Ver cases</Link>
              <Link href="/produtos" className="text-[#00708C] font-semibold underline underline-offset-4 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C]">Conhecer produtos</Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Valores */}
      <div className="px-4 md:px-6 py-16 md:py-20 border-b border-[rgba(0,112,140,0.08)] bg-[#f8fafb]">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-semibold text-[#00708C] uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
            Como trabalhamos
          </div>
          <h2 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-4xl mb-12">
            Nossos valores
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, i) => (
              <div
                key={value.title}
                className="bg-white border border-[rgba(0,112,140,0.12)] rounded-2xl p-6 hover:border-[#00708C] hover:shadow-lg transition-all"
              >
                <div className="w-8 h-8 rounded-lg bg-linear-to-br from-[#00708C] to-[#012C40] flex items-center justify-center mb-4 text-white text-xs font-bold font-mono">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-base mb-2">
                  {value.title}
                </h3>
                <p className="text-sm text-[rgba(1,44,64,0.6)] leading-relaxed font-(family-name:--font-dm-sans)">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Equipe publicada no Sanity */}
      {members.length > 0 && <div className="px-4 md:px-6 py-16 md:py-20 border-b border-[rgba(0,112,140,0.08)] bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-semibold text-[#00708C] uppercase tracking-widest mb-3 font-(family-name:--font-dm-sans)">
            Quem faz acontecer
          </div>
          <h2 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-4xl mb-12">
            A equipe
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((member) => (
              <MemberCard key={member._id} member={member} />
            ))}
          </div>
        </div>
      </div>}

      {/* CTA */}
      <div className="px-4 md:px-6 py-16 bg-[#f8fafb] border-t border-[rgba(0,112,140,0.08)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-2xl md:text-3xl mb-4">
            Vamos construir algo juntos?
          </h2>
          <p className="text-[rgba(1,44,64,0.6)] mb-8 font-(family-name:--font-dm-sans)">
            Conte o contexto da sua operação para conversarmos sobre uma
            primeira entrega.
          </p>
          <Link
            href="/contato"
            className="inline-flex items-center gap-2 px-8 py-4 bg-linear-to-br from-[#00708C] to-[#012C40] text-white text-base font-semibold rounded-xl hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00708C] transition-shadow font-(family-name:--font-dm-sans)"
          >
            Falar com a equipe
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
