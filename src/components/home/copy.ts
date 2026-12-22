import type { Locale } from "@/lib/i18n/routes";

type Localized = Record<Locale, string>;

export const homeCases = ["deolhoemvoce", "moon-tracking", "cuidodevoce", "arcadepulse", "block-surge"];

export const clients: { name: string; url: string; work: Localized }[] = [
  {
    name: "Área Comunicação",
    url: "https://areacom.com.br",
    work: {
      pt: "Automações internas que agilizam os processos da agência e o atendimento aos clientes dela.",
      en: "Internal automations that speed up the agency's processes and its client service.",
    },
  },
  {
    name: "Volpe Capital",
    url: "https://volpecapital.com",
    work: { pt: "Site institucional.", en: "Corporate website." },
  },
];

export const homeCopy = {
  pt: {
    casesTitle: "O que já colocamos para funcionar",
    casesText: "Dados públicos, serviços municipais, monitoramento e jogos. Cada projeto abre com as telas e a história de como foi feito.",
    clientsTitle: "Também trabalhamos com",
    contactTitle: "O próximo ponto é o seu desafio",
    contactText: "Conte o contexto, o que já funciona e o que precisa mudar. A partir daí, definimos juntos o próximo passo.",
    contactButton: "Conte seu desafio",
    whatsapp: "Conversar pelo WhatsApp",
    preferEmail: "Prefere e-mail?",
  },
  en: {
    casesTitle: "What we have already put to work",
    casesText: "Public data, municipal services, monitoring and games. Each project opens with its screens and the story of how it was made.",
    clientsTitle: "We have also worked with",
    contactTitle: "The next dot is your challenge",
    contactText: "Tell us the context, what already works and what needs to change. From there, we define the next step together.",
    contactButton: "Tell us your challenge",
    whatsapp: "Chat on WhatsApp",
    preferEmail: "Prefer email?",
  },
} satisfies Record<Locale, Record<string, string>>;
