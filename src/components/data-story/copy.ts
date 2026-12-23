import type { Locale } from "@/lib/i18n/routes";
import { REAIS_PER_POINT } from "@/lib/open-data/expenses";

interface StageCopy {
  eyebrow: string;
  title: string;
  text: string;
  link: string;
}

interface StoryCopy {
  opening: StageCopy & { explore: string };
  software: StageCopy;
  data: Omit<StageCopy, "title"> & { title: (total: string) => string; staticText: string };
  automation: StageCopy;
  bars: {
    title: (year: number) => string;
    text: string;
    source: string;
    sourceName: string;
    sourceNotes: (date: string) => string;
    table: (states: number) => string;
    tableLabel: string;
    caption: (year: number) => string;
    state: string;
  };
}

const thousandsPerPoint = REAIS_PER_POINT / 1000;

export const storyCopy: Record<Locale, StoryCopy> = {
  pt: {
    opening: {
      eyebrow: "Software sob medida, dados e automação para empresas",
      title: "Do dado disperso à decisão",
      text: "Informação espalhada não ajuda ninguém. A Rino conecta sistemas, organiza dados e constrói o software que coloca tudo para trabalhar.",
      link: "Conte seu desafio",
      explore: "Explorar dados reais",
    },
    software: {
      eyebrow: "Software sob medida",
      title: "Cada sistema no seu lugar, todos conversando",
      text: "Planilhas, ERP, CRM e WhatsApp passam a alimentar um só fluxo, feito para o jeito como a sua equipe trabalha.",
      link: "Conhecer software sob medida",
    },
    data: {
      eyebrow: "Dados e painéis",
      title: (total) => `${total} para explorar`,
      text: `Estes pontos são dados reais: a cota parlamentar da Câmara, por estado e mês. Cada ponto vale R$ ${thousandsPerPoint} mil. Arraste para girar e aponte uma coluna para ver o valor.`,
      staticText: "Dados reais da cota parlamentar da Câmara, por estado e tipo de despesa. Escolha um tipo e veja o resultado logo abaixo.",
      link: "Conhecer dados e painéis",
    },
    automation: {
      eyebrow: "Automação e IA aplicada",
      title: "O repetitivo anda sozinho. A exceção chega a uma pessoa.",
      text: "Pedidos e documentos passam por uma conferência automática. O que foge da regra para e espera a decisão da sua equipe.",
      link: "Conhecer automação e IA",
    },
    bars: {
      title: (year) => `Os seis estados com maior despesa em ${year}`,
      text: "O mesmo dado e o mesmo filtro, em uma leitura direta.",
      source: "Fonte:",
      sourceName: "Dados Abertos da Câmara dos Deputados",
      sourceNotes: (date) => `, arquivo de ${date}. Valores líquidos, com estornos descontados e sem as lideranças partidárias. Os meses recentes ainda podem receber lançamentos.`,
      table: (states) => `Ver a tabela com os ${states} estados`,
      tableLabel: "Tabela de despesas por estado",
      caption: (year) => `Despesas da cota parlamentar por estado e grupo em ${year}`,
      state: "Estado",
    },
  },
  en: {
    opening: {
      eyebrow: "Custom software, data and automation for business",
      title: "From scattered data to decisions",
      text: "Scattered information helps no one. Rino connects systems, organizes data and builds the software that puts it all to work.",
      link: "Tell us your challenge",
      explore: "Explore real data",
    },
    software: {
      eyebrow: "Custom software",
      title: "Every system in its place, all of them talking",
      text: "Spreadsheets, ERP, CRM and WhatsApp feed a single workflow, built around the way your team works.",
      link: "About custom software",
    },
    data: {
      eyebrow: "Data and dashboards",
      title: (total) => `${total} to explore`,
      text: `These dots are real data: expense allowances in Brazil's Chamber of Deputies, by state and month. Each dot is R$ ${thousandsPerPoint}K. Drag to rotate and point at a column to see its value.`,
      staticText: "Real data on expense allowances in Brazil's Chamber of Deputies, by state and expense type. Choose a type and see the result just below.",
      link: "About data and dashboards",
    },
    automation: {
      eyebrow: "Automation and applied AI",
      title: "Routine work moves on its own. Exceptions reach a person.",
      text: "Requests and documents go through an automatic check. Anything outside the rules stops and waits for your team's decision.",
      link: "About automation and AI",
    },
    bars: {
      title: (year) => `The six states with the highest expenses in ${year}`,
      text: "The same data and the same filter, in a direct reading.",
      source: "Source:",
      sourceName: "Chamber of Deputies Open Data (Brazil)",
      sourceNotes: (date) => `, file dated ${date}. Net values, with refunds deducted and party leadership offices excluded. Recent months may still receive entries.`,
      table: (states) => `See the table with all ${states} states`,
      tableLabel: "Table of expenses by state",
      caption: (year) => `Expense allowances by state and group in ${year}`,
      state: "State",
    },
  },
};
