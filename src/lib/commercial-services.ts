interface ServiceEditorial {
  when: string;
  deliverables: string;
  example: string;
  start: string;
  cta: string;
  supersedes: string[];
  supportingLink?: { href: string; label: string };
}

interface CommercialService {
  id: string;
  sourceSlugs: string[];
  scope: string[];
  title: string;
  problem: string;
  delivery: string;
  homeSummary?: string;
  editorial?: ServiceEditorial;
}

export const commercialServices: CommercialService[] = [
  {
    id: "software-sob-medida",
    sourceSlugs: ["projetos-personalizados", "games-corporativos"],
    scope: ["Mapear usuários, permissões e etapas do processo.", "Definir as integrações e uma primeira entrega utilizável.", "Validar o fluxo com a equipe antes de ampliar o escopo."],
    title: "Software sob medida",
    problem: "Sistemas que acompanham o jeito como a sua equipe trabalha",
    delivery: "Desenvolvemos portais, sistemas internos e integrações para operações que já não cabem em planilhas ou nas ferramentas atuais. Podemos construir um sistema novo ou evoluir uma parte do que sua empresa já usa.",
    editorial: {
      when: "Sua equipe precisa reunir aprovações, documentos e históricos em um só lugar, dar acesso a clientes e parceiros ou conectar sistemas que hoje exigem digitação duplicada.",
      deliverables: "Um fluxo funcional com telas para cada perfil de usuário, regras de negócio, permissões e integrações definidas no escopo. A documentação e a passagem de conhecimento são combinadas desde o início para que sua equipe saiba como operar e evoluir o sistema.",
      example: "Em um portal de propostas, o comercial registra a oportunidade, a equipe revisa a versão, o responsável aprova e o sistema mantém o histórico até a entrega. A primeira versão pode atender só a aprovação e o histórico, sem substituir o CRM.",
      start: "Escolhemos com você um fluxo prioritário, identificamos quem participa e quais sistemas precisam conversar. A partir daí, definimos o que entra na primeira entrega e como validá-la.",
      cta: "Conversar sobre meu sistema",
      supersedes: ["software-sob-medida", "projetos-personalizados"],
    },
  },
  {
    id: "dados-e-paineis",
    sourceSlugs: ["analise-dados", "analise-de-dados", "paineis-clientes", "paineis-para-clientes"],
    scope: ["Identificar fontes, qualidade e frequência de atualização dos dados.", "Definir indicadores e quem precisa consultar cada informação.", "Validar um painel inicial com os responsáveis pela operação."],
    title: "Dados e painéis",
    problem: "Indicadores que sua equipe consegue conferir e usar",
    delivery: "Conectamos planilhas, bancos de dados e sistemas para transformar informações dispersas em consultas e painéis que ajudam a decidir. Definimos o que cada indicador representa, de onde vem o dado e com que frequência pode ser atualizado.",
    editorial: {
      when: "Cada área chega à reunião com uma planilha diferente, o fechamento exige conferências manuais ou é difícil explicar de onde saiu um total.",
      deliverables: "Integração das fontes autorizadas, regras para tratar dados incompletos ou divergentes e painéis com filtros por período, unidade ou etapa. Quando a fonte permite, o usuário pode abrir os registros que compõem um indicador. A frequência de atualização e o acesso aos detalhes são definidos no escopo.",
      example: "Em um painel de operação, a gestão acompanha solicitações recebidas, concluídas e atrasadas por equipe. Ao identificar um aumento nos atrasos, pode abrir os registros daquele período e distinguir o que está pendente do que ainda não foi atualizado na fonte.",
      start: "Escolhemos uma decisão que o painel precisa apoiar, revisamos uma amostra de dados e validamos as regras antes de expandir para mais indicadores.",
      cta: "Conversar sobre meus dados",
      supersedes: ["dados-e-paineis", "analise-dados", "analise-de-dados", "paineis-clientes", "paineis-para-clientes"],
      supportingLink: { href: "/projetos/deolhoemvoce", label: "Ver o case De Olho em Você" },
    },
  },
  {
    id: "automacao-e-ia",
    sourceSlugs: ["ia-negocios", "ia-para-o-seu-negocio", "ia-para-negocios", "ia-para-o-negocio", "ia-para-negocio"],
    scope: ["Escolher uma tarefa e explicitar suas regras e exceções.", "Avaliar acessos, dados e necessidade de revisão humana.", "Testar o fluxo com critérios de qualidade definidos em conjunto."],
    title: "Automação e IA aplicada",
    problem: "Menos tarefas manuais, mais controle sobre o processo",
    delivery: "Integramos as ferramentas que sua equipe já usa para que informações, documentos e aprovações avancem sem precisar ser copiados ou cobrados a cada etapa. Quando há textos ou documentos para interpretar, a IA pode ajudar a extrair e classificar informações. Sua equipe define as regras e decide quais etapas exigem revisão humana.",
    homeSummary: "Automatizamos tarefas, conferências e aprovações entre os sistemas que sua equipe já usa. Aplicamos IA onde ela ajuda a interpretar informações, com revisão humana nas decisões que exigem análise.",
    editorial: {
      when: "Sua equipe repete as mesmas conferências, copia dados entre sistemas, perde tempo cobrando aprovações ou precisa juntar informações de várias fontes antes de concluir uma tarefa.",
      deliverables: "Um fluxo automatizado com gatilhos, regras e integrações definidos no escopo. O fluxo pode incluir validação de campos, notificações, aprovações e histórico de execução. Se uma informação estiver faltando ou uma integração falhar, a exceção vai para a pessoa responsável tratar, em vez de passar adiante como se estivesse correta.",
      example: "No fechamento mensal de uma agência, o fluxo reúne os comprovantes de cada entrega, verifica se os campos obrigatórios estão preenchidos e sinaliza o que falta. A IA pode sugerir a classificação de documentos recebidos em formatos diferentes. A equipe revisa as divergências e aprova o material antes de enviá-lo para faturamento.",
      start: "Escolhemos um processo recorrente e revisamos com sua equipe exemplos reais: um caso que segue o fluxo normal e outro que costuma dar trabalho. A partir daí, definimos o que automatizar primeiro, quais acessos são necessários e como medir o resultado, por exemplo pelo tempo gasto, pela quantidade de conferências manuais ou pelas pendências identificadas antes da entrega.",
      cta: "Conversar sobre meu processo",
      supersedes: ["automacao-e-ia", "ia-negocios", "ia-para-o-seu-negocio", "ia-para-negocios", "ia-para-o-negocio", "ia-para-negocio"],
    },
  },
];
