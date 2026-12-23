import type { Locale } from "@/lib/i18n/routes";

export type Figure = "height" | "bands" | "average" | "hexagon" | "share" | "leaders";

export interface GuideCopy {
  title: string;
  text: string;
  reading: { figure: Figure; title: string; text: string }[];
  trialsTitle: string;
  trialsText: string;
  trialButton: string;
  usesTitle: string;
  usesText: string;
  usesHeader: [business: string, height: string, answer: string];
  uses: [business: string, height: string, answer: string][];
  careTitle: string;
  care: string[];
}

const labels = {
  pt: {
    trialsTitle: "Experimente",
    trialsText: "Cada botão ajusta o mapa para responder a uma pergunta.",
    trialButton: "Ver no mapa",
    usesTitle: "Para que serve em uma empresa",
    usesHeader: ["Área", "O que a altura mostraria", "Pergunta que responde"] as GuideCopy["usesHeader"],
    careTitle: "Cuidados na leitura",
  },
  en: {
    trialsTitle: "Try it",
    trialsText: "Each button sets the map up to answer a question.",
    trialButton: "See on the map",
    usesTitle: "How a company can use it",
    usesHeader: ["Area", "What height would show", "Question it answers"] as GuideCopy["usesHeader"],
    careTitle: "Reading with care",
  },
};

export const expensesGuide: Record<Locale, GuideCopy> = {
  pt: {
    ...labels.pt,
    title: "Como ler este mapa",
    text: "A cota parlamentar é o valor que a Câmara paga por despesas do mandato, como passagens, escritório e divulgação. O mapa soma essas despesas por estado e transforma cada soma em altura.",
    reading: [
      { figure: "height", title: "Mais alto, maior valor", text: "Um estado com o dobro da altura tem cerca do dobro da despesa. A cor repete a informação: quanto mais clara no tema escuro, ou mais escura no claro, maior o valor." },
      { figure: "bands", title: "Cada faixa é um mês", text: "Na vista do ano todo, a lateral empilha os meses, com janeiro na base. Uma faixa larga indica um mês de despesa alta." },
      { figure: "average", title: "Total ou média", text: "O total favorece estados com muitas cadeiras na Câmara. A média divide o valor pelas cadeiras e permite uma comparação mais justa." },
    ],
    usesText: "Troque a despesa pública pelos números da empresa e a leitura continua a mesma.",
    uses: [
      ["Vendas", "Faturamento por região", "Onde crescemos e onde perdemos espaço?"],
      ["Logística", "Entregas ou atrasos por estado", "Qual rota precisa de reforço?"],
      ["Atendimento", "Chamados por cliente ativo", "Onde o serviço exige mais da equipe?"],
    ],
    care: [
      "Área não é valor: um estado grande no mapa pode ter despesa baixa. Compare as alturas, não os tamanhos.",
      "Uma torre alta não indica irregularidade. Distância até Brasília, número de cadeiras e tipo de despesa influenciam.",
      "Torres da frente podem esconder as de trás. Gire o mapa ou use a lista com os valores exatos.",
    ],
  },
  en: {
    ...labels.en,
    title: "How to read this map",
    text: "The parliamentary allowance is what the Chamber of Deputies pays for the costs of a mandate, such as travel, offices and outreach. The map adds up these expenses by state and turns each sum into height.",
    reading: [
      { figure: "height", title: "Taller means a higher value", text: "A state twice as tall has about twice the expenses. Colour repeats the information: lighter in the dark theme, or darker in the light one, means a higher value." },
      { figure: "bands", title: "Each band is a month", text: "In the yearly view, the sides stack the months, with January at the bottom. A wide band is a month of high expenses." },
      { figure: "average", title: "Total or average", text: "The total favours states with many seats in the Chamber. The average divides the value by the seats and allows a fairer comparison." },
    ],
    usesText: "Replace public expenses with your company's numbers and the map reads the same way.",
    uses: [
      ["Sales", "Revenue by region", "Where are we growing and where are we losing ground?"],
      ["Logistics", "Deliveries or delays by state", "Which route needs support?"],
      ["Customer service", "Tickets per active customer", "Where does service demand most from the team?"],
    ],
    care: [
      "Area is not value: a large state on the map may have low expenses. Compare heights, not sizes.",
      "A tall tower does not mean wrongdoing. Distance to Brasília, number of seats and type of expense all matter.",
      "Towers in front may hide those behind. Rotate the map or use the list with the exact values.",
    ],
  },
};

export const populationGuide: Record<Locale, GuideCopy> = {
  pt: {
    ...labels.pt,
    title: "Como ler este mapa",
    text: "Densidade demográfica é o número de pessoas dividido pela área onde elas vivem. Aqui, o Brasil foi dividido em blocos do mesmo tamanho no mapa, para comparar lugares sem depender das fronteiras.",
    reading: [
      { figure: "hexagon", title: "Um hexágono, um lugar", text: "Cada bloco tem cerca de 35 km de largura. Ele reúne todas as pessoas que moravam ali no Censo, mesmo que sejam de cidades diferentes." },
      { figure: "height", title: "Mais alto, mais gente por km²", text: "Na altura proporcional, o dobro da altura é o dobro da densidade. A opção Realçada aumenta os valores pequenos, para mostrar as cidades menores." },
      { figure: "share", title: "O destaque em laranja", text: "Escolha uma parte da população. O mapa pinta os lugares mais densos, um a um, até somar essa parte, e calcula quanto do território eles ocupam." },
    ],
    usesText: "Saber onde as pessoas estão ajuda a decidir onde a empresa deve estar.",
    uses: [
      ["Expansão", "Moradores em volta de cada ponto", "Onde abrir a próxima unidade?"],
      ["Entregas", "Pedidos por km²", "Onde vale ter um centro de distribuição?"],
      ["Mercado", "Clientes sobre a população", "Em que regiões ainda somos pouco conhecidos?"],
    ],
    care: [
      "A densidade é a média do bloco. Um bairro cheio ao lado de uma área vazia aparece com um valor intermediário.",
      "A parte do território depende do tamanho do bloco: com blocos menores, ela seria ainda menor.",
      "O Censo registra onde as pessoas moram, não onde trabalham ou circulam durante o dia.",
    ],
  },
  en: {
    ...labels.en,
    title: "How to read this map",
    text: "Population density is the number of people divided by the area where they live. Here Brazil is split into blocks of the same size on the map, so places can be compared regardless of borders.",
    reading: [
      { figure: "hexagon", title: "One hexagon, one place", text: "Each block is about 35 km wide. It gathers everyone who lived there at the time of the Census, even from different cities." },
      { figure: "height", title: "Taller means more people per km²", text: "With proportional height, twice as tall is twice the density. The Enhanced option raises small values to reveal smaller towns." },
      { figure: "share", title: "The orange highlight", text: "Choose a share of the population. The map paints the densest places, one by one, until they add up to that share, and works out how much territory they take." },
    ],
    usesText: "Knowing where people are helps a company decide where to be.",
    uses: [
      ["Expansion", "Residents around each location", "Where should the next branch open?"],
      ["Deliveries", "Orders per km²", "Where is a distribution centre worthwhile?"],
      ["Market", "Customers relative to population", "In which regions are we still little known?"],
    ],
    care: [
      "Density is the average of the block. A crowded district next to an empty area shows an intermediate value.",
      "The share of territory depends on block size: with smaller blocks it would be even smaller.",
      "The Census records where people live, not where they work or move during the day.",
    ],
  },
};

export const amendmentsGuide: Record<Locale, GuideCopy> = {
  pt: {
    ...labels.pt,
    title: "Como ler este mapa",
    text: "Emenda parlamentar é a parte do orçamento federal que deputados e senadores indicam para obras, serviços e compras. O mapa segue o dinheiro já pago até a cidade de quem o recebeu.",
    reading: [
      { figure: "height", title: "Uma torre, uma cidade", text: "Na altura proporcional, o dobro da altura é o dobro do valor. A opção Realçada aumenta os valores pequenos, para mostrar também as cidades que receberam menos." },
      { figure: "average", title: "Total ou por habitante", text: "O total mostra onde está o volume. O valor por habitante divide a soma pela população e permite comparar uma capital com uma cidade pequena." },
      { figure: "leaders", title: "As dez primeiras em laranja", text: "O destaque acompanha os filtros. Mude o ano, o lugar ou quem recebeu e o ranking é refeito na hora." },
    ],
    usesText: "Troque as emendas pelos pagamentos da empresa e o mapa vira uma ferramenta de gestão.",
    uses: [
      ["Compras", "Gasto por cidade do fornecedor", "Dependemos demais de uma região?"],
      ["Vendas", "Receita por habitante", "Em que cidades pequenas vendemos bem?"],
      ["Auditoria", "Pagamentos fora do padrão", "Que registro precisa ser conferido?"],
    ],
    care: [
      "O valor aparece onde está quem recebeu, que nem sempre é onde o dinheiro foi usado. Os governos estaduais aparecem na capital, e o Distrito Federal, que não tem prefeitura, conta como governo estadual.",
      "Receber mais não indica irregularidade nem melhor gestão. Obras, hospitais e o tamanho da população influenciam.",
      "Em cidades muito pequenas, uma única obra já eleva o valor por habitante. Veja também o total.",
    ],
  },
  en: {
    ...labels.en,
    title: "How to read this map",
    text: "Parliamentary amendments are the part of Brazil's federal budget that members of Congress assign to works, services and purchases. The map follows the money already paid to the city of whoever received it.",
    reading: [
      { figure: "height", title: "One tower, one city", text: "With proportional height, twice as tall is twice the value. The Enhanced option raises small values, to show the cities that received less as well." },
      { figure: "average", title: "Total or per resident", text: "The total shows where the volume is. The value per resident divides the sum by the population, so a state capital can be compared with a small city." },
      { figure: "leaders", title: "The top ten in orange", text: "The highlight follows the filters. Change the year, the place or who received it and the ranking is redone instantly." },
    ],
    usesText: "Replace amendments with your company's payments and the map becomes a management tool.",
    uses: [
      ["Purchasing", "Spending by supplier's city", "Do we depend too much on one region?"],
      ["Sales", "Revenue per resident", "In which small cities do we sell well?"],
      ["Audit", "Payments outside the pattern", "Which record needs checking?"],
    ],
    care: [
      "The value appears where the recipient is, which is not always where the money was used. State governments appear in the state capital, and the Federal District, which has no city hall, counts as a state government.",
      "Receiving more does not mean wrongdoing or better management. Works, hospitals and population size all matter.",
      "In very small cities, a single project already raises the value per resident. Check the total too.",
    ],
  },
};
