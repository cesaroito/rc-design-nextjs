import type { Locale } from "@/lib/i18n/routes";

type Localized = Record<Locale, string>;

interface HomeCase {
  slug: string;
  // Posição, na galeria do Sanity, da tela que melhor representa o projeto.
  screenshot: number;
  // Avisa, no card, que a tela não mostra números de uma operação real.
  simulated?: boolean;
  clientNote?: Localized;
}

export const homeCases: HomeCase[] = [
  { slug: "deolhoemvoce", screenshot: 3 },
  {
    slug: "moon-tracking",
    screenshot: 1,
    simulated: true,
    clientNote: {
      pt: "Clientes: cidades de Bertioga e Santa Bárbara d'Oeste.",
      en: "Clients: the cities of Bertioga and Santa Bárbara d'Oeste, Brazil.",
    },
  },
  { slug: "cuidodevoce", screenshot: 4, simulated: true },
  { slug: "arcadepulse", screenshot: 1 },
  { slug: "block-surge", screenshot: 3 },
];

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
  {
    name: "Muzicrave",
    url: "https://muzicrave.com",
    work: {
      pt: "Site e busca de artistas brasileiros, integrada à API do Discogs.",
      en: "Website and search tool for Brazilian artists, integrated with the Discogs API.",
    },
  },
];

export const homeCopy = {
  pt: {
    casesTitle: "O que já colocamos para funcionar",
    casesText: "Dados públicos, serviços municipais, monitoramento e jogos. Cada projeto abre com as telas e a história de como foi feito.",
    openCase: "Ver o projeto",
    simulated: "Tela de demonstração, com dados de exemplo.",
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
    openCase: "View project",
    simulated: "Demo screen with sample data.",
    clientsTitle: "We have also worked with",
    contactTitle: "The next dot is your challenge",
    contactText: "Tell us the context, what already works and what needs to change. From there, we define the next step together.",
    contactButton: "Tell us your challenge",
    whatsapp: "Chat on WhatsApp",
    preferEmail: "Prefer email?",
  },
} satisfies Record<Locale, Record<string, string>>;
