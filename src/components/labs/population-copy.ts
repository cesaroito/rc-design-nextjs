import type { Locale } from "@/lib/i18n/routes";
import type { HowCopy, TrialCopy } from "./copy";

interface PopulationCopy {
  title: string;
  text: string;
  hint: string;
  mapLabel: string;
  share: { label: string; value: (share: string) => string; play: string; pause: string };
  relief: { label: string; proportional: string; enhanced: string };
  scope: { label: string; country: string };
  panel: { title: (place: string) => string; country: string; people: string; territory: string; residents: string; area: string; density: string };
  ranking: { title: string; text: string };
  trials: { half: (territory: string) => TrialCopy; amazon: (territory: string) => TrialCopy; towns: TrialCopy };
  source: { text: string; grid: string };
  how: HowCopy;
  closing: { title: string; text: string };
}

export const populationCopy: Record<Locale, PopulationCopy> = {
  pt: {
    title: "Onde o Brasil vive",
    text: "Cada torre mostra quantas pessoas vivem por km² naquele lugar, segundo o Censo 2022. Escolha uma parte da população e veja quanto do país ela ocupa.",
    hint: "Arraste para girar. Toque em um lugar para ver só o estado dele.",
    mapLabel: "Mapa do Brasil com a densidade de cada estado",
    share: { label: "Parte da população em destaque", value: (share) => `${share} das pessoas`, play: "Reproduzir o destaque", pause: "Pausar" },
    relief: { label: "Altura", proportional: "Proporcional", enhanced: "Realçada" },
    scope: { label: "Lugar", country: "Brasil todo" },
    panel: { title: (place) => `Em destaque: ${place}`, country: "Brasil", people: "das pessoas vivem em", territory: "do território", residents: "População", area: "Área", density: "Densidade média" },
    ranking: { title: "Densidade por estado", text: "Habitantes por km² em cada estado. Selecione um deles para ver só as suas torres no mapa." },
    trials: {
      half: (territory) => ({ title: "Onde vive metade do Brasil?", text: `Em cerca de ${territory} do território. As torres em laranja somam metade da população do país.` }),
      amazon: (territory) => ({ title: "E no Amazonas?", text: `Metade da população do estado vive em cerca de ${territory} da sua área, em volta de Manaus. As cidades seguem os rios.` }),
      towns: { title: "O que as grandes cidades escondem?", text: "São Paulo é tão densa que achata o resto do mapa. Na altura realçada, aparecem o litoral e as cidades do interior." },
    },
    source: { text: "divulgada pelo IBGE em células de 10 km, reunidas aqui em hexágonos de cerca de 35 km. Os totais por estado são os do Censo; as partes do território são calculadas sobre os hexágonos e são aproximadas.", grid: "Grade Estatística do Censo 2022" },
    how: {
      title: "Como foi feito",
      items: [
        { title: "90 mil células, um só arquivo", text: "Lemos a grade oficial do IBGE, somamos as pessoas por hexágono e conferimos o resultado com o total do Censo." },
        { title: "8 mil torres de uma vez", text: "A placa de vídeo desenha todas as torres em um único comando. Por isso o mapa responde na hora, mesmo no celular." },
        { title: "Leitura para todos", text: "Sem 3D, a página mostra um mapa plano por estado. A lista funciona com teclado e com leitor de tela." },
      ],
    },
    closing: { title: "Onde estão os seus clientes?", text: "Cruzamos os dados da sua empresa com dados públicos para mostrar onde vender, entregar ou abrir a próxima unidade." },
  },
  en: {
    title: "Where Brazil lives",
    text: "Each tower shows how many people live per km² in that place, according to the 2022 Census. Choose a share of the population and see how much of the country it takes.",
    hint: "Drag to rotate. Tap a place to see only its state.",
    mapLabel: "Map of Brazil with the density of each state",
    share: { label: "Highlighted share of the population", value: (share) => `${share} of people`, play: "Play the highlight", pause: "Pause" },
    relief: { label: "Height", proportional: "Proportional", enhanced: "Enhanced" },
    scope: { label: "Place", country: "All of Brazil" },
    panel: { title: (place) => `Highlighted: ${place}`, country: "Brazil", people: "of people live in", territory: "of the territory", residents: "Population", area: "Area", density: "Average density" },
    ranking: { title: "Density by state", text: "People per km² in each state. Select one to see only its towers on the map." },
    trials: {
      half: (territory) => ({ title: "Where does half of Brazil live?", text: `In about ${territory} of the territory. The orange towers add up to half of the country's population.` }),
      amazon: (territory) => ({ title: "What about Amazonas?", text: `Half of the state's population lives in about ${territory} of its area, around Manaus. Towns follow the rivers.` }),
      towns: { title: "What do big cities hide?", text: "São Paulo is so dense that it flattens the rest of the map. With enhanced height, the coast and the inland towns appear." },
    },
    source: { text: "published by IBGE in 10 km cells, grouped here into hexagons about 35 km wide. State totals are those of the Census; shares of territory are calculated from the hexagons and are approximate.", grid: "2022 Census Statistical Grid" },
    how: {
      title: "How it was made",
      items: [
        { title: "90 thousand cells, one file", text: "We read IBGE's official grid, add up the people in each hexagon and check the result against the Census total." },
        { title: "8 thousand towers at once", text: "The graphics card draws every tower in a single command. That is why the map responds instantly, even on a phone." },
        { title: "Readable by everyone", text: "Without 3D, the page shows a flat map by state. The list works with a keyboard and a screen reader." },
      ],
    },
    closing: { title: "Where are your customers?", text: "We combine your company's data with public data to show where to sell, deliver or open the next branch." },
  },
};
