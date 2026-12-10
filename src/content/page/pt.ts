import type { PageCopy } from "./type.ts";

/** The designed page in Portuguese. */
export const pt: PageCopy = {
  site: {
    name: "Rafa Souza",
    role: "Desenvolvedor full-stack",
    stack: "Ruby on Rails · React · aplicações de IA",
    title: "Rafa Souza · desenvolvedor full-stack e back-end",
    description:
      "Desenvolvedor full-stack em Belo Horizonte: três anos de Rails e PostgreSQL em software do SUS, e o Balcão, um atendente de IA em Rails, no ar.",
  },
  header: {
    skip: "Ir para o conteúdo",
    language: "Idioma",
    cv: "Currículo",
  },
  opening: {
    sentence:
      "Três anos construindo software de missão crítica para o SUS e, antes disso, farmacêutico: já estive dos dois lados do balcão.",
    facts: [
      {
        text: "3 anos de Rails e PostgreSQL em produção, em dezenas de municípios",
        lead: "3 anos",
      },
      {
        text: "Balcão: um atendente de IA em Rails 8.1 e React, no ar, com o código aberto",
        lead: "Balcão",
      },
      {
        text: "3 idiomas: português nativo, inglês profissional, espanhol avançado",
        lead: "3 idiomas",
      },
    ],
    place: "Belo Horizonte, Brasil · UTC−3",
    availability:
      "Disponível para vagas full-stack, back-end ou de engenharia de IA: remoto, e aberto a híbrido em Belo Horizonte.",
    asOf: "dezembro de 2026",
    actions: {
      cv: "Currículo (PDF)",
      email: "E-mail",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    summary: "Resumo e ações",
  },
  balcao: {
    title: "Balcão",
    sentence:
      "Um atendente de IA para uma farmácia de bairro. Fictícia. Funcionando. Com a caixa de vidro aberta.",
    look: "Ele consulta estoque e preço, reserva produtos para retirada e recusa orientação clínica. Ao lado da conversa, mostra cada chamada ao modelo, cada ferramenta, os tokens e o custo.",
    note: "A farmácia é fictícia; o site é uma demonstração, na web e no Telegram.",
    figures: [
      { value: "2.114", label: "exemplos de RSpec" },
      {
        value: "33/33",
        label: "perguntas de saúde testadas contra o modelo real",
      },
      { value: "22", label: "decisões de arquitetura registradas" },
      { value: "6 dias", label: "até o MVP, metade do prazo planejado" },
    ],
    asOf: "em 5 de dez. de 2026",
    stack:
      "Rails 8.1 · PostgreSQL 18 · React + TypeScript · Claude (SDK oficial de Ruby) · Kamal 2 · uma VM",
    actions: {
      demo: "Conversar com o atendente",
      code: "Código",
      design: "Documento de design",
    },
    alt: "A conversa com o atendente e, ao lado, a caixa de vidro: as chamadas ao modelo, as ferramentas, os tokens e o custo.",
  },
  pendulum: {
    title: "Pendulum",
    sentence:
      "Um pêndulo em cadeia de 1 a 512 massas, desenhado como luz, para agarrar e arremessar no navegador.",
    look: "Antes de qualquer desenho, as 92 equações do artigo em que ele se baseia foram conferidas uma a uma, por derivações independentes. A física do navegador é testada contra esse resultado.",
    figures: [
      { value: "92", label: "equações do artigo conferidas" },
      {
        value: "1e-12",
        label: "tolerância da física do navegador contra a referência",
      },
      { value: "3", label: "motores de navegador a cada mudança" },
    ],
    asOf: "em 5 de dez. de 2026",
    stack:
      "TypeScript · WebGL2 puro, sem biblioteca gráfica · cálculo de referência em Python",
    actions: {
      open: "Abrir a peça",
      code: "Código",
      check: "A conferência do artigo",
    },
    alt: "Uma corrente de pêndulos em branco sobre um fundo escuro, no meio de um disco de rastros de luz rosa e violeta.",
    play: "Experimente aqui",
    stop: "Parar a gravação",
    close: "Fechar a peça",
  },
  path: {
    title: "Trajetória",
    sentence:
      "Antes de escrever software para farmácias do SUS, trabalhei em uma delas.",
    entries: [
      {
        period: "2025–",
        heading: "Projetos independentes",
        line: "Balcão, Pendulum e três ferramentas para agentes de IA e VMs descartáveis.",
      },
      {
        period: "2022–2025",
        heading: "Crescer Tecnologia · desenvolvedor de software",
        line: "Sistema de gestão das unidades do SUS em dezenas de municípios, em Rails e PostgreSQL. Assumi e tornei confiável o módulo de alocação de leitos e construí três integrações com APIs de laboratórios.",
      },
      {
        period: "2021–2022",
        heading: "Trybe · formação em desenvolvimento web",
      },
      {
        period: "2014–2020",
        heading: "Olympia · cofundador e operação",
        line: "Bar cooperativo em Belo Horizonte.",
      },
      {
        period: "2011–2014",
        heading: "Hospital das Clínicas da UFMG · farmacêutico",
        line: "Dispensação de medicamentos e almoxarifado num ambulatório do SUS.",
      },
      { period: "2005–2011", heading: "UFMG · graduação em Farmácia" },
    ],
    open: {
      title: "Código aberto",
      items: [
        "RuboCop: um pull request incorporado (#15451, jul. de 2026). A mensagem de uma regra passou a citar os parênteses que a própria correção automática adiciona.",
        "sandbox-ai, vmlease e vmseed: três ferramentas para isolar agentes de IA e criar VMs descartáveis, com CI verde.",
      ],
    },
  },
  contact: {
    title: "Contato",
    sentence: "O caminho mais curto é o e-mail.",
    email: { copy: "Copiar", copied: "Copiado" },
    cv: {
      own: "Currículo em português (PDF)",
      other: "Currículo em inglês (PDF)",
    },
    languages:
      "Português (nativo) · inglês (profissional) · espanhol (avançado)",
    colophon:
      "Este site é TypeScript sem framework e sem dependências em execução, escrito por agentes de código (Claude Code) a partir de uma especificação escrita, com testes e CI. O código é aberto.",
    source: "Ver o código",
    privacy:
      "Este site não usa cookies e não guarda nada no seu navegador. Ele conta as visitas pelo GoatCounter: a página, a seção que um link abriu e as seções vistas, os links e botões usados, o endereço de onde você veio, a etiqueta de um link que eu divulguei e a largura da sua tela. Do acesso, o GoatCounter deduz o navegador, o sistema operacional, o país e o idioma, e guarda cada um só como contagem, separado dos outros. Ele mantém na memória, por até 8 horas, o endereço IP e a linha com que o navegador se apresenta, só para contar uma visita uma única vez, e nunca os grava. Com o Global Privacy Control ou o Do Not Track ativado no seu navegador, nada é contado. A hospedagem é do GitHub Pages, que registra o endereço IP de cada acesso segundo a política do GitHub. O Pendulum, quando você o inicia, é carregado do site dele, pendulum.rafasouza.dev.br, que conta as visitas pelo Cloudflare Web Analytics.",
    licence:
      "© 2026 Rafa Souza. Código sob licença MIT; textos e currículo, todos os direitos reservados.",
  },
  notFound: {
    title: "Página não encontrada · Rafa Souza",
    line: "Esta página não existe.",
    link: "Voltar ao início",
  },
};
