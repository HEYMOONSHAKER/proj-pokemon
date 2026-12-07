# Pokédex

Pokédex feita com HTML, CSS e JavaScript puro, com todos os **1025 Pokémon** (9 gerações) carregados da [PokeAPI](https://pokeapi.co).

## Como usar

Abra o `index.html` no navegador. Não precisa instalar nada nem rodar servidor.

> Precisa de internet para carregar os Pokémon. Sem conexão, a Pokédex entra em **modo offline** e mostra os 15 Pokémon que têm GIF na pasta `src/imagens`.

## Funcionalidades

- **Todos os Pokémon** com carregamento por rolagem infinita (24 por vez)
- **Busca** por nome ou número (Enter abre direto quando há um único resultado)
- **Filtros** por tipo e por geração/região, e **ordenação** por número ou nome
- Clicar em um **tipo** em qualquer cartão filtra a lista por ele
- **Favoritos** (estrela no cartão) com filtro próprio
- **Pokémon aleatório**
- **Detalhes** em janela com 4 abas:
  - *Sobre*: descrição, altura, peso, habilidades (com oculta), gênero, captura, habitat, grupos de ovo, selo de lendário/mítico
  - *Status*: barras dos status base e total
  - *Evoluções*: cadeia evolutiva completa, inclusive ramificada (ex.: Eevee), com nível/item de evolução; clique para navegar
  - *Fraquezas*: fraquezas, resistências e imunidades calculadas pelos tipos
- Versão **shiny**, **grito** do Pokémon e navegação **anterior/próximo** (também pelas setas ← →)
- **Minha equipe**: monte um time de até 6 e veja a análise defensiva (tipos que ameaçam vários membros)
- **Link direto** para um Pokémon: `index.html#pokemon/25`
- **Tema claro/escuro** salvo no navegador (respeita a preferência do sistema na primeira visita)
- Favoritos, equipe e tema ficam salvos no `localStorage`
- Layout responsivo, carregamento com esqueleto, botão de voltar ao topo e acessível por teclado

## Estrutura

```
index.html
src/
  css/
    reset.css        reset básico
    estilos.css      estilos da página, cartões, modal e equipe
    scrollbar.css    barra de rolagem (clara e escura)
  js/
    dados.js         tipos, gerações, tabela de efetividade e dados offline
    api.js           requisições à PokeAPI com cache e imagens com fallback
    utilidades.js    funções auxiliares (formatação, cálculo de fraquezas)
    equipe.js        montagem e análise da equipe
    modal.js         janela de detalhes
    index.js         listagem, busca, filtros, favoritos e tema
  imagens/           GIFs originais, pokébola, sol e lua
```

## Detalhes técnicos

- O índice (nome e tipos de todos os Pokémon) é montado com só 19 requisições e fica em cache por 7 dias, então busca e filtros são instantâneos.
- Descrições dos cartões só são buscadas quando o cartão aparece na tela (`IntersectionObserver`).
- Imagens: GIF local quando existe, depois GIF animado do Showdown, arte oficial e sprite clássico, nessa ordem.
- Scripts comuns (sem módulos ES) para funcionar abrindo o arquivo direto, sem servidor.
