import type { Locale } from "@/lib/i18n/routes";
import type { HowCopy, TrialCopy } from "./copy";

interface AmendmentsCopy {
  title: string;
  text: (total: string, period: string) => string;
  hint: string;
  mapLabel: string;
  metric: { label: string; total: string; perPerson: string };
  recipient: { label: string; options: [cityHalls: string, states: string, organisations: string]; all: string };
  year: { label: string; all: string };
  relief: { label: string; proportional: string; enhanced: string };
  scope: { label: string; country: string };
  panel: {
    title: (place: string) => string;
    country: string;
    back: string;
    position: (position: string, total: string, place: string) => string;
    perPerson: string;
    residents: string;
    received: string;
    total: string;
    link: string;
  };
  cities: { title: string; text: string; search: string; empty: string; shown: (shown: number, found: string) => string };
  ranking: { title: string; text: string };
  trials: { total: (city: string) => TrialCopy; perPerson: (people: string, value: string) => TrialCopy; suppliers: TrialCopy };
  source: { name: string; text: (date: string, unlocated: string) => string; project: string; projectText: string };
  how: HowCopy;
  closing: { title: string; text: string };
}

export const amendmentsCopy: Record<Locale, AmendmentsCopy> = {
  pt: {
    title: "O caminho das emendas",
    text: (total, period) => `As prefeituras receberam ${total} em emendas parlamentares em ${period}. Cada torre é uma cidade, e as dez primeiras aparecem em laranja.`,
    hint: "Arraste para girar. Toque em uma cidade para ver quanto ela recebeu.",
    mapLabel: "Mapa do Brasil com o valor das emendas em cada estado",
    metric: { label: "Medida", total: "Total", perPerson: "Por habitante" },
    recipient: { label: "Quem recebeu", options: ["Prefeituras", "Governos estaduais", "Entidades e empresas"], all: "Todos" },
    year: { label: "Ano do pagamento", all: "Todos" },
    relief: { label: "Altura", proportional: "Proporcional", enhanced: "Realçada" },
    scope: { label: "Lugar", country: "Brasil todo" },
    panel: {
      title: (place) => `As dez primeiras: ${place}`,
      country: "Brasil",
      back: "Voltar ao ranking",
      position: (position, total, place) => `${position}ª entre ${total} cidades: ${place}`,
      perPerson: "por habitante",
      residents: "População",
      received: "Quem recebeu",
      total: "Total",
      link: "Ver a cidade no De Olho em Você",
    },
    cities: {
      title: "Ranking das cidades",
      text: "A lista segue a medida, o recebedor, o ano e o lugar escolhidos no mapa. Procure uma cidade e selecione para vê-la no mapa.",
      search: "Procurar cidade",
      empty: "Nenhuma cidade com esse nome neste recorte.",
      shown: (shown, found) => `Mostrando ${shown} de ${found} cidades.`,
    },
    ranking: { title: "Por estado", text: "A soma das cidades de cada estado, com os mesmos filtros. Selecione um estado para ver só as cidades dele." },
    trials: {
      total: (city) => ({ title: "Quem mais recebe são as maiores cidades?", text: `Nem sempre. No total pago às prefeituras, a primeira é ${city}, e não a cidade mais populosa do país.` }),
      perPerson: (people, value) => ({ title: "E na conta por habitante?", text: `O mapa muda. Cidades com menos de 20 mil habitantes têm ${people} da população e ficaram com ${value} do valor das prefeituras.` }),
      suppliers: { title: "Por que há torres longe das prefeituras?", text: "Entidades e empresas aparecem na cidade em que estão registradas. Uma máquina comprada em uma fábrica conta para a cidade da fábrica." },
    },
    source: {
      name: "Portal da Transparência, emendas por favorecido",
      text: (date, unlocated) => `arquivo de ${date}. Valores líquidos recebidos em cada ano, sem correção pela inflação, com emendas aprovadas em anos anteriores. O mapa começa em 2025 porque, até agosto de 2024, a maior parte dos repasses às cidades era registrada em Brasília, no banco pagador. Ficaram de fora ${unlocated} registrados em bancos ou sem cidade identificada. População: Censo 2022, IBGE.`,
      project: "De Olho em Você",
      projectText: "Este mapa nasceu do ranking de emendas do nosso projeto",
    },
    how: {
      title: "Como foi feito",
      items: [
        { title: "Do pagamento à cidade", text: "Lemos o arquivo oficial com cada pagamento, somamos por cidade e por tipo de recebedor e comparamos o total com o da fonte." },
        { title: "Dado estranho não vira mapa", text: "Bilhões apareciam em Brasília só porque o banco pagador fica lá. Encontramos o desvio, escolhemos os anos confiáveis e explicamos o corte." },
        { title: "Leitura para todos", text: "Sem 3D, a página mostra um mapa plano por estado. A busca e as listas funcionam com teclado e com leitor de tela." },
      ],
    },
    closing: { title: "Para onde vai o dinheiro da sua empresa?", text: "Organizamos pagamentos, contratos e fornecedores em um painel que mostra cada valor no lugar certo." },
  },
  en: {
    title: "Where amendments go",
    text: (total, period) => `City halls received ${total} in parliamentary budget amendments in ${period}. Each tower is a city, and the top ten are in orange.`,
    hint: "Drag to rotate. Tap a city to see how much it received.",
    mapLabel: "Map of Brazil with the value of amendments in each state",
    metric: { label: "Measure", total: "Total", perPerson: "Per resident" },
    recipient: { label: "Who received it", options: ["City halls", "State governments", "Organisations and companies"], all: "All" },
    year: { label: "Year of payment", all: "All" },
    relief: { label: "Height", proportional: "Proportional", enhanced: "Enhanced" },
    scope: { label: "Place", country: "All of Brazil" },
    panel: {
      title: (place) => `Top ten: ${place}`,
      country: "Brazil",
      back: "Back to the ranking",
      position: (position, total, place) => `No. ${position} of ${total} cities: ${place}`,
      perPerson: "per resident",
      residents: "Population",
      received: "Who received it",
      total: "Total",
      link: "See the city on De Olho em Você",
    },
    cities: {
      title: "City ranking",
      text: "The list follows the measure, recipient, year and place chosen on the map. Search for a city and select it to see it on the map.",
      search: "Search for a city",
      empty: "No city with that name in this view.",
      shown: (shown, found) => `Showing ${shown} of ${found} cities.`,
    },
    ranking: { title: "By state", text: "The sum of the cities in each state, with the same filters. Select a state to see only its cities." },
    trials: {
      total: (city) => ({ title: "Do the largest cities receive the most?", text: `Not always. In the total paid to city halls, the first is ${city}, not the country's most populous city.` }),
      perPerson: (people, value) => ({ title: "What about per resident?", text: `The map changes. Cities with fewer than 20,000 residents have ${people} of the population and received ${value} of the value paid to city halls.` }),
      suppliers: { title: "Why are there towers away from city halls?", text: "Organisations and companies appear in the city where they are registered. A machine bought from a factory counts towards the factory's city." },
    },
    source: {
      name: "Transparency Portal, amendments by recipient",
      text: (date, unlocated) => `file dated ${date}. Net values received in each year, not adjusted for inflation, including amendments approved in earlier years. The map starts in 2025 because, until August 2024, most transfers to cities were recorded in Brasília, at the paying bank. We left out ${unlocated} recorded at banks or without an identified city. Population: 2022 Census, IBGE.`,
      project: "De Olho em Você",
      projectText: "This map grew out of the amendments ranking in our project",
    },
    how: {
      title: "How it was made",
      items: [
        { title: "From payment to city", text: "We read the official file with every payment, add it up by city and type of recipient, and compare the total with the source." },
        { title: "Odd data does not become a map", text: "Billions appeared in Brasília only because the paying bank is there. We found the distortion, chose the reliable years and explain the cut." },
        { title: "Readable by everyone", text: "Without 3D, the page shows a flat map by state. The search and the lists work with a keyboard and a screen reader." },
      ],
    },
    closing: { title: "Where does your company's money go?", text: "We organise payments, contracts and suppliers in a dashboard that shows each value in the right place." },
  },
};
