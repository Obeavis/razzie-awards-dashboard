export const pt = {
  meta: {
    description: "Indicados e vencedores da categoria Pior Filme do Golden Raspberry Awards.",
    dashboard: {
      title: "Dashboard",
      description:
        "Estatísticas do Pior Filme do Golden Raspberry Awards: anos com mais vencedores, estúdios campeões e intervalos entre vitórias.",
    },
    movies: {
      title: "Filmes",
      description: "Lista de indicados e vencedores do Pior Filme, com filtros por ano e por vencedor.",
    },
  },
  skipToContent: "Ir para o conteúdo",
  nav: { label: "Principal", dashboard: "Dashboard", movies: "Filmes" },
  dashboard: {
    hero: {
      eyebrow: "Golden Raspberry Awards",
      title: "Own Your Bad",
      subtitle: "Os piores filmes de Hollywood desde 1981",
    },
    loading: "Carregando painel",
    loadError: { toast: "Não conseguimos carregar os dados agora.", retry: "Tentar novamente" },
    years: { title: "Anos com mais de um vencedor", year: "Ano", winners: "Vencedores" },
    studios: { title: "Top 3 estúdios com mais vitórias", studio: "Estúdio", wins: "Vitórias" },
    intervals: {
      title: "Produtores com maior e menor intervalo entre vitórias",
      longest: "Maior intervalo",
      shortest: "Menor intervalo",
      years: { one: "{count} ano", other: "{count} anos" },
      span: "de {previous} a {following}",
    },
    winners: {
      title: "Vencedores por ano",
      label: "Ano",
      placeholder: "Ex.: 1986",
      submit: "Buscar",
      hint: "Informe um ano para ver os vencedores.",
      invalid: "Digite um ano com 4 dígitos, como 1986.",
      empty: "Nenhum vencedor em {year}.",
      id: "Id",
      year: "Ano",
      movie: "Filme",
    },
  },
  error: {
    badge: "Erro 500",
    title: "Algo deu errado.",
    description: "Não conseguimos carregar os dados agora. Tente novamente em instantes.",
    retry: "Tentar novamente",
    image: "Uma framboesa triste, sentada, com as mãos no rosto",
  },
  footer: { disclaimer: "Projeto independente, sem vínculo com os Razzie Awards®." },
  language: { label: "Idioma" },
};

export type Dictionary = typeof pt;
