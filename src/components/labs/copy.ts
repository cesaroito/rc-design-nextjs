import type { Locale } from "@/lib/i18n/routes";

interface SharedCopy {
  eyebrow: string;
  experiments: { label: string; expenses: string; population: string; amendments: string };
  map: { zoomIn: string; zoomOut: string; reset: string; scale: string };
}

export const sharedCopy: Record<Locale, SharedCopy> = {
  pt: {
    eyebrow: "Rino Labs",
    experiments: { label: "Experimentos", expenses: "Despesas", population: "População", amendments: "Emendas" },
    map: { zoomIn: "Aproximar", zoomOut: "Afastar", reset: "Voltar à posição inicial", scale: "Altura e cor" },
  },
  en: {
    eyebrow: "Rino Labs",
    experiments: { label: "Experiments", expenses: "Expenses", population: "Population", amendments: "Amendments" },
    map: { zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Back to the initial view", scale: "Height and colour" },
  },
};

export interface HowCopy {
  title: string;
  items: { title: string; text: string }[];
}

export interface TrialCopy {
  title: string;
  text: string;
}

interface LabsCopy {
  title: string;
  text: (year: number) => string;
  metric: { label: string; total: string; perSeat: string };
  group: { label: string; all: string };
  month: { label: string; wholeYear: string; play: string; pause: string };
  map: { label: string; hint: string };
  compare: { title: string; empty: string; clear: string; rank: (position: number) => string; seats: (seats: number) => string; monthly: string; perGroup: string; type: string };
  ranking: { title: string; text: string };
  trials: { average: (total: string, perSeat: string) => TrialCopy; months: TrialCopy; distance: TrialCopy };
  source: { text: (date: string) => string; expenses: string; map: string };
  how: HowCopy;
  closing: { title: string; text: string };
}

export const labsCopy: Record<Locale, LabsCopy> = {
  pt: {
    title: "O Brasil em relevo",
    text: (year) => `A altura de cada estado mostra quanto a cota parlamentar da Câmara pagou em ${year}. Gire o mapa, avance os meses e compare dois estados.`,
    metric: { label: "Medida", total: "Total", perSeat: "Média por cadeira" },
    group: { label: "Tipo de despesa", all: "Todas" },
    month: { label: "Mês", wholeYear: "Ano todo", play: "Reproduzir os meses", pause: "Pausar" },
    map: { label: "Mapa do Brasil com os estados", hint: "Arraste para girar. Toque em um estado para comparar. Na vista do ano, cada faixa lateral é um mês." },
    compare: {
      title: "Comparar estados",
      empty: "Escolha até dois estados no mapa ou na lista completa.",
      clear: "Limpar",
      rank: (position) => `${position}º entre 27`,
      seats: (seats) => `${seats} cadeiras`,
      monthly: "Mês a mês",
      perGroup: "Por tipo de despesa",
      type: "Tipo",
    },
    ranking: { title: "Todos os estados", text: "A lista segue a medida, o tipo e o mês escolhidos no mapa. Selecione um estado para comparar." },
    trials: {
      average: (total, perSeat) => ({ title: "Quem lidera quando a conta é justa?", text: `No total do ano, o maior valor é de ${total}. Na média por cadeira, é de ${perSeat}. A medida escolhida muda a resposta.` }),
      months: { title: "O ano tem ritmo?", text: "Reproduza os meses e observe quando o relevo sobe e desce. Os meses mais recentes ainda podem receber lançamentos." },
      distance: { title: "Distância custa caro?", text: "Compare o transporte do Amazonas com o do Distrito Federal, onde fica a Câmara, na média por cadeira." },
    },
    source: {
      text: (date) => `arquivo de ${date}. Valores líquidos, com estornos descontados e sem as lideranças partidárias. A média divide o valor pelas cadeiras de cada estado. Os meses recentes ainda podem receber lançamentos.`,
      expenses: "Dados Abertos da Câmara dos Deputados",
      map: "Malha dos estados: IBGE.",
    },
    how: {
      title: "Como foi feito",
      items: [
        { title: "Dado oficial, atualizado sozinho", text: "Uma rotina semanal baixa o arquivo público, soma os valores por estado, mês e tipo, e recusa arquivos incompletos antes de publicar." },
        { title: "3D no próprio navegador", text: "A cena usa Three.js e React Three Fiber, com efeitos programados para a placa de vídeo. Não há nada para instalar." },
        { title: "Leitura para todos", text: "O mesmo dado aparece em mapa plano, lista e gráfico. A página funciona sem 3D, com teclado e com leitor de tela." },
      ],
    },
    closing: { title: "E se fosse a sua operação?", text: "Vendas por região, entregas, atendimentos ou obras: o mesmo mapa pode mostrar os números da sua empresa." },
  },
  en: {
    title: "Brazil in relief",
    text: (year) => `The height of each state shows how much the Chamber of Deputies paid in expense allowances in ${year}. Rotate the map, move through the months and compare two states.`,
    metric: { label: "Measure", total: "Total", perSeat: "Average per seat" },
    group: { label: "Expense type", all: "All" },
    month: { label: "Month", wholeYear: "Whole year", play: "Play the months", pause: "Pause" },
    map: { label: "Map of Brazil by state", hint: "Drag to rotate. Tap a state to compare. In the yearly view, each band on the side is a month." },
    compare: {
      title: "Compare states",
      empty: "Choose up to two states on the map or in the full list.",
      clear: "Clear",
      rank: (position) => `No. ${position} of 27`,
      seats: (seats) => `${seats} seats`,
      monthly: "Month by month",
      perGroup: "By expense type",
      type: "Type",
    },
    ranking: { title: "All states", text: "The list follows the measure, type and month chosen on the map. Select a state to compare." },
    trials: {
      average: (total, perSeat) => ({ title: "Who leads when the count is fair?", text: `Over the year, the highest total is from ${total}. On average per seat, it is from ${perSeat}. The measure you choose changes the answer.` }),
      months: { title: "Does the year have a rhythm?", text: "Play the months and watch when the relief rises and falls. The most recent months may still receive entries." },
      distance: { title: "Is distance expensive?", text: "Compare transport in Amazonas with the Federal District, home of the Chamber, on average per seat." },
    },
    source: {
      text: (date) => `file dated ${date}. Net values, with refunds deducted and party leadership offices excluded. The average divides the value by the seats of each state. Recent months may still receive entries.`,
      expenses: "Chamber of Deputies Open Data",
      map: "State boundaries: IBGE.",
    },
    how: {
      title: "How it was made",
      items: [
        { title: "Official data that updates itself", text: "A weekly routine downloads the public file, adds up values by state, month and type, and rejects incomplete files before publishing." },
        { title: "3D in the browser", text: "The scene uses Three.js and React Three Fiber, with effects written for the graphics card. There is nothing to install." },
        { title: "Readable by everyone", text: "The same data appears as a flat map, a list and a chart. The page works without 3D, with a keyboard and with a screen reader." },
      ],
    },
    closing: { title: "What if it were your operation?", text: "Sales by region, deliveries, support or construction sites: the same map can show your company's numbers." },
  },
};
