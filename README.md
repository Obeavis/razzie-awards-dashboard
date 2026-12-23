# Razzies
Demo: **https://razzie-awards-dashboard.vercel.app/**

Dashboard e lista de filmes dos Golden Raspberry Awards (categoria Pior Filme), com dados da API pública do desafio.


**Situação atual:** o projeto está completo e no ar em **https://razzie-awards-dashboard.vercel.app/**. Tem as duas telas pedidas, interface em português e inglês, tema escuro, versão para celular e testes automatizados.

Projeto independente, sem vínculo com os Razzie Awards® nem com a empresa que mantém a API.

| Requisito do desafio | Onde está |
|---|---|
| Menu com Dashboard e Lista de filmes | [cabeçalho e navegação](src/components/layout/site-header.tsx) |
| Painel: anos com mais de um vencedor | [years-panel](src/components/dashboard/years-panel.tsx) |
| Painel: top 3 estúdios com mais vitórias | [studios-panel](src/components/dashboard/studios-panel.tsx) e a regra em [domain.ts](src/features/movies/domain.ts) |
| Painel: produtores com maior e menor intervalo entre vitórias | [intervals-panel](src/components/dashboard/intervals-panel.tsx) |
| Painel: vencedores de um ano buscado | [winners-panel](src/components/dashboard/winners-panel.tsx) e [winners-search](src/components/dashboard/winners-search.tsx) |
| Lista paginada com filtro por ano e por vencedor | [movies-browser](src/components/movies/movies-browser.tsx), [pagination](src/components/movies/pagination.tsx) e [movies-table](src/components/movies/movies-table.tsx) |
| Testes unitários | [175 testes](#testes), sempre ao lado do código (`x.ts` e `x.test.ts`) |
| Responsivo de 320px a telas grandes, sem rolagem horizontal ([como foi conferido](#acessibilidade-e-responsividade)) |
| Código de qualidade | [arquitetura em camadas](#arquitetura) e [decisões](#decisões-e-o-que-se-perde-com-cada-uma) |
| README | este arquivo |

## Como rodar

É preciso ter o Node 20.19 ou superior (o [.nvmrc](.nvmrc) usa o 24).

```powershell
npm install
npm run dev
```

Abra http://localhost:3000. O endereço sem idioma redireciona para `/pt`.

A API padrão é a do desafio (`https://challenge.outsera.tech/api/movies`). Para trocar, copie o [.env.example](.env.example) para `.env.local` e mude `API_BASE_URL`.

| Comando | O que faz |
|---|---|
| `npm run dev` | sobe o servidor de desenvolvimento |
| `npm run typecheck` | gera os tipos do Next e confere o TypeScript |
| `npm run lint` | roda o ESLint |
| `npm run test:run` | roda os testes uma vez (`npm test` fica observando) |
| `npm run build` | gera a versão de produção |
| `npm start` | serve a versão gerada pelo `build` |

Atenção: o `npm run build` consulta a API para pré-renderizar as páginas. Se a API estiver fora do ar nesse momento, o build falha. Basta rodar de novo quando ela voltar.

## Telas

- **Dashboard** (`/pt`): quatro painéis, cada um carrega por conta própria. A busca de vencedores por ano guarda o ano na URL (`/pt?year=1986`), então o resultado pode ser compartilhado.
- **Filmes** (`/pt/movies`): lista com filtro por ano, filtro por vencedor e tamanho da página. Tudo fica na URL, então o botão Voltar do navegador funciona. No celular a tabela vira cartões empilhados. Vencedores têm o selo dourado "Vencedor"; os demais dizem "Indicado" em texto.
- **Idioma:** a bandeira no cabeçalho troca entre português e inglês e mantém os filtros da tela.
- **Página não encontrada** e **página de erro** (`/pt/error`): têm a mesma identidade visual do resto.

Se a API falhar, o painel continua mostrando o carregamento e abre um aviso (toast) fixo, com o botão "Tentar novamente".

## Arquitetura

```mermaid
flowchart LR
  navegador[Navegador] --> pagina["Páginas e componentes de servidor (Next 16)"]
  pagina --> cache["Dados em cache (use cache, dias)"]
  cache --> service[Service]
  service --> domain["Domain (regras puras)"]
  service --> repo["Repository (interface)"]
  repo --> http["Repository HTTP + Zod"]
  http --> api["API do desafio"]
```

As camadas, de cima para baixo:

| Camada | Onde | O que faz |
|---|---|---|
| Páginas e componentes | [src/app](src/app) e [src/components](src/components) | montam a tela; só viram componente de cliente onde há estado ou evento (filtros, paginação, toast) |
| Dados em cache | [dashboard-data.ts](src/features/movies/dashboard-data.ts) e [movies-list-data.ts](src/features/movies/movies-list-data.ts) | validam a entrada e guardam a resposta por dias |
| Service | [movies-service.ts](src/features/movies/movies-service.ts) | valida a entrada com Zod e orquestra |
| Domain | [domain.ts](src/features/movies/domain.ts) e [pagination.ts](src/features/movies/pagination.ts) | regras puras e testáveis (ex.: top 3 estúdios, janela de páginas) |
| Repository | [movies-repository.ts](src/features/movies/movies-repository.ts) e [http-movies-repository.ts](src/features/movies/http-movies-repository.ts) | interface e implementação HTTP, protegida por `server-only` |
| Cliente HTTP | [http-client.ts](src/features/movies/http-client.ts) | `fetch` com tempo limite de 10 s e resposta validada pelo Zod |

Erros usam um tipo padronizado, o [AppError](src/lib/app-error.ts) (422 para entrada inválida, 502 e 504 para falha da API), e a entrada passa por [parseInput](src/lib/parse-input.ts), que devolve mensagens por campo.

### Estrutura

```text
src/
  app/[lang]/         rotas por idioma (dashboard, movies, error, not-found)
  components/         dashboard, movies e layout
  config/             leitura da URL da API
  features/movies/    schemas, domain, service, repository e dados em cache
  i18n/               dicionários pt e en
  lib/                AppError, parseInput, settle, parâmetros de busca
  test-utils/         ajudantes de teste
```

### Decisões e o que se perde com cada uma

| Decisão | Por quê | O que se perde |
|---|---|---|
| Idioma na rota (`/pt`, `/en`) | cada idioma tem uma URL própria e a página já nasce traduzida, sem cookie nem troca depois do carregamento | o endereço tem o prefixo; abrir o seletor de idioma em nova aba perde os filtros |
| Tudo é buscado no servidor | a API não aceita chamadas do navegador (não tem CORS) | todo dado passa pelo servidor do Next |
| Cache de dias, com validação antes dele | os dados dos Razzies quase não mudam, e a página abre rápido | o cache fica na memória de cada instância; um dado novo só aparece depois de expirar |
| Filtros e página na URL, com `<form>` comum | link compartilhável e o Voltar funciona | cada filtro é uma navegação; a lista é refeita no servidor |
| Zod nas duas pontas | a resposta da API e a entrada do usuário são validadas, não presumidas | um pouco mais de código nos schemas |
| Tailwind v4 com tokens próprios, só tema escuro | identidade própria, sem aparência de biblioteca pronta | não há tema claro |
| Sem busca nem ordenação na lista | a API não oferece; fazer no cliente exigiria baixar tudo | o usuário não ordena nem pesquisa por título |

Paleta: fundo `#0B0D0A`, superfície `#141713`, borda `#292E27`, primário `#A2AD8C`, dourado `#C5A66A` (só no selo de vencedor), framboesa `#B23A48` (só na marca), texto `#F5F4EB` e secundário `#A8ACA1`. Fonte: Geist.

## Testes

```powershell
npm run test:run
```

São 175 testes em 33 arquivos, com Vitest, jsdom e Testing Library. Cobrem as regras de domínio, o cliente HTTP (tempo limite, JSON inválido, resposta fora do formato), o service, as validações, cada painel, os filtros, a paginação, o seletor de idioma, o aviso de erro e as páginas de erro e 404.

O que os testes não provam: o comportamento de verdade no navegador (rolagem, foco, layout). Isso foi conferido à parte, num Chrome real, como descrito abaixo.

## Acessibilidade e responsividade

- Navegação inteira por teclado, com "ir para o conteúdo", anel de foco visível e ordem do Tab coerente.
- Status sempre com texto, nunca só com cor (o vencedor tem a palavra "Vencedor").
- O resultado da lista é anunciado para leitores de tela (região `role="status"`), e o movimento é desligado com `prefers-reduced-motion`.
- Botões de página com 44px de altura no celular e 32px no desktop.
- O [axe-core](https://github.com/dequelabs/axe-core) foi rodado em 8 páginas e 4 larguras (1280, 768, 390 e 320 px), com zero violações no fim.
- Conferido a 390px e 320px, sem rolagem horizontal.

Não foi testado com leitor de tela de verdade (NVDA ou VoiceOver), nem em modo de alto contraste do Windows.

## Publicação

O projeto está na Vercel, ligada ao repositório: cada merge na `main` publica sozinho, e cada PR ganha um link de prévia. Não é preciso configurar nada, porque `API_BASE_URL` tem valor padrão.

## Uso de IA

Usei IA como ferramenta de apoio, como faria em um projeto real. 
Com o **Claude Code** (Anthropic), avaliei abordagens, pedi sugestões para melhorar funções, na criação de testes e investiguei bugs.
Com o **ChatGPT** (OpenAI), explorei referências visuais e gerei imagens. Revisei as sugestões antes de aplicá-las, tomei as decisões finais de escopo, arquitetura e visual e validei o projeto com typecheck, lint, testes, build e conferências manuais.

**Claude Code**
- Apoio nas decisões de arquitetura
- Apoio na criação dos testes
- Apoio para melhorar funções, avaliar abordagens e investigar bugs
- Colaboração na documentação do projeto
- Apoio na elaboração das mensagens de commit e PR

**Skills usadas no Claude Code**
- `code-review-and-quality`: revisão antes de cada PR
- `accessibility-engineering`: auditoria de acessibilidade (com axe-core)
- `ponytail` (review e audit): revisão da mudança e auditoria geral, com achados corrigidos

**ChatGPT**
- Apoio à direção visual e aos layouts, com referências de MUBI, Letterboxd, Awwwards, A24 e do Golden Raspberry Awards. Essas referências ajudaram a construir uma identidade visual própria para o projeto.
- Apoio na criação de imagens e elementos de identidade visual, incluindo ilustrações de framboesas para as páginas de erro e 404.


## Desafios e problemas encontrados

- **A API não tem CORS.** O navegador não consegue chamá-la, então tudo precisa passar pelo servidor. Isso moldou o projeto: os dados são buscados em componentes de servidor e a busca por ano e os filtros viram navegação, não chamada do cliente.
- **Chave de cache com a URL crua.** A primeira versão da lista cacheava pela URL como veio, então `?page=abc` e variações criavam entradas de cache à toa. Passou a validar antes e cachear só a consulta já normalizada. A mesma correção foi feita depois na busca de vencedores por ano.
- **Leitura de `searchParams` em tempo de execução.** Com `cacheComponents`, ler dado não cacheado exige `await connection()` dentro de `<Suspense>`. A busca por ano foi para o cache e esse caso saiu.
- **O build chama a API.** A pré-renderização depende da API estar no ar na hora do build.
- **Rolagem depois de mudar de página.** Rolar antes do resultado chegar não funcionava, porque a página ainda estava curta (era o skeleton). A rolagem passou a acontecer quando a paginação aparece de novo.
- **Filtros desatualizados depois do Voltar.** Os campos mantinham o valor antigo; hoje são recriados quando a URL muda.
- **Testes com transições vazando.** No Vitest, uma navegação que nunca termina deixa a transição do React pendurada e contamina os testes seguintes. Os testes agora seguram e liberam a navegação de propósito.
- **Rotas sem idioma caíam em 404.** `/movies` direto não existia. Agora qualquer caminho sem idioma redireciona para `/pt/<caminho>` mantendo a busca.

## O que ficou de fora

A lista só tem os filtros por ano e por vencedor, e não tem ordenação nem busca por título, estúdio ou produtor. É de propósito: a API só aceita `page`, `size`, `year` e `winner`.

Dava para fazer isso no front-end, baixando todos os filmes e filtrando e ordenando no navegador. Não fiz, porque:

- a paginação, o ano e o vencedor já são resolvidos pela API; refazer parte no cliente deixaria duas fontes de verdade e resultados que podem discordar;
- a lista deixaria de ser uma consulta pequena e passaria a depender de baixar tudo, o que não escala se a base crescer;
- um filtro ou uma ordenação que só funciona na cópia local engana quem espera que ele valha para todos os registros.

Se a API ganhar esses parâmetros, entram nos [próximos passos](#próximos-passos) com pouco trabalho: os filtros já vivem na URL e passam pelas mesmas camadas.

## Limitações para produção

- O cache de dias fica na memória de cada instância. Em produção com várias instâncias, cada uma busca por conta própria e expira no seu tempo.
- A disponibilidade depende da API de terceiros. Fora do ar, o usuário vê o carregamento e o aviso de erro, mas não vê dados.
- Como o build consulta a API, um deploy pode falhar por causa dela.
- Não há CI neste repositório, e não há teste de ponta a ponta automatizado; a verificação no navegador foi feita por script manual.
- Não há monitoramento nem registro de erros em produção.

## Próximos passos

1. **CI** (GitHub Actions) rodando `typecheck`, `lint`, testes e `build` em todo PR.
2. **Teste de ponta a ponta** num navegador (Playwright ou Cypress) para os fluxos de filtro, paginação e troca de idioma, no lugar da verificação manual.
3. **Teste com leitor de tela de verdade** (NVDA e VoiceOver) e em modo de alto contraste.
4. **Cache compartilhado** entre instâncias, com revalidação, em vez de memória por instância.
5. **Trocar de idioma em nova aba** sem perder os filtros.
6. **Busca por título e ordenação** na lista, quando a API passar a oferecer (veja [O que ficou de fora](#o-que-ficou-de-fora)).
7. **PWA** para abrir sem internet, se houver necessidade real.
8. **Monitoramento** de erros e de disponibilidade da API.
