/* =========================================================
   POKÉDEX - ARQUIVO PRINCIPAL
   Listagem, busca, filtros, favoritos e tema
   ========================================================= */

const POR_PAGINA = 24;

const estado = {
    indice: [],          // todos os Pokémon (id, nome, tipos)
    porId: new Map(),
    filtrados: [],       // resultado após busca/filtros
    exibidos: 0,         // quantos cartões já estão na tela
    offline: false,
    filtros: { busca: "", tipo: "", geracao: "", favoritos: false, ordem: "numero-asc" },
    favoritos: new Set(lerArmazenamento("pokedex:favoritos") || []),
};

/* ---------- Elementos ---------- */
const botaoAlterarTema = document.getElementById("botao-alterar-tema");
const body = document.querySelector("body");
const imagemBotaoTrocaDeTema = document.querySelector(".imagem-botao");
const listagem = document.getElementById("listagem-pokemon");
const resumo = document.getElementById("resumo");
const aviso = document.getElementById("aviso");
const campoBusca = document.getElementById("busca");
const filtroTipo = document.getElementById("filtro-tipo");
const filtroGeracao = document.getElementById("filtro-geracao");
const ordenacao = document.getElementById("ordenacao");
const botaoFavoritos = document.getElementById("botao-favoritos");
const botaoAleatorio = document.getElementById("botao-aleatorio");
const botaoLimpar = document.getElementById("botao-limpar");
const botaoCarregarMais = document.getElementById("botao-carregar-mais");
const sentinela = document.getElementById("sentinela");
const botaoTopo = document.getElementById("botao-topo");

/* =========================================================
   TEMA (claro / escuro) - agora salvo no navegador
   ========================================================= */
function aplicarTema(escuro) {
    body.classList.toggle("modo-escuro", escuro);
    if (escuro) {
        imagemBotaoTrocaDeTema.setAttribute("src", "./src/imagens/moon.png");
        imagemBotaoTrocaDeTema.setAttribute("alt", "imagem da lua");
    } else {
        imagemBotaoTrocaDeTema.setAttribute("src", "./src/imagens/sun.png");
        imagemBotaoTrocaDeTema.setAttribute("alt", "imagem do sol");
    }
}

botaoAlterarTema.addEventListener("click", () => {
    const modoEscuroLigado = body.classList.contains("modo-escuro");
    aplicarTema(!modoEscuroLigado);
    salvarArmazenamento("pokedex:tema", modoEscuroLigado ? "claro" : "escuro");
});

function iniciarTema() {
    const salvo = lerArmazenamento("pokedex:tema");
    const prefereEscuro = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    aplicarTema(salvo ? salvo === "escuro" : prefereEscuro);
}

/* =========================================================
   FAVORITOS
   ========================================================= */
function ehFavorito(id) {
    return estado.favoritos.has(id);
}

function alternarFavorito(id) {
    if (estado.favoritos.has(id)) estado.favoritos.delete(id);
    else estado.favoritos.add(id);
    salvarArmazenamento("pokedex:favoritos", [...estado.favoritos]);
    atualizarFavoritoNosCartoes(id);
    if (estado.filtros.favoritos) aplicarFiltros(false);
}

function atualizarFavoritoNosCartoes(id) {
    const botao = listagem.querySelector(`.cartao-pokemon[data-id="${id}"] .botao-favoritar`);
    if (!botao) return;
    const favorito = ehFavorito(id);
    botao.textContent = favorito ? "★" : "☆";
    botao.classList.toggle("ativo", favorito);
    botao.setAttribute("aria-pressed", String(favorito));
}

/* =========================================================
   CARTÕES (mesma estrutura do projeto original)
   ========================================================= */
const observadorDescricoes = "IntersectionObserver" in window
    ? new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            observadorDescricoes.unobserve(entrada.target);
            carregarDescricao(entrada.target);
        });
    }, { rootMargin: "200px" })
    : null;

async function carregarDescricao(cartao) {
    const id = Number(cartao.dataset.id);
    const paragrafo = cartao.querySelector(".descricao");
    const local = LOCAIS_POR_ID.get(id);

    if (estado.offline) {
        paragrafo.textContent = local ? local.descricao : "Descrição indisponível no modo offline.";
        return;
    }
    try {
        const especie = await buscarEspecie(id);
        paragrafo.textContent = escolherIdioma(especie.flavor_text_entries, "flavor_text")
            || "Sem descrição disponível.";
    } catch {
        paragrafo.textContent = local ? local.descricao : "Não foi possível carregar a descrição.";
    }
}

function criarCartao(pokemon) {
    const cartao = document.createElement("li");
    cartao.className = "cartao-pokemon";
    cartao.dataset.id = pokemon.id;
    cartao.tabIndex = 0;
    cartao.setAttribute("aria-label", `${formatarNome(pokemon.nome)}, ver detalhes`);
    const tipoPrincipal = TIPOS[pokemon.tipos[0]];
    if (tipoPrincipal) cartao.style.setProperty("--cor-tipo", tipoPrincipal.cor);

    const favorito = ehFavorito(pokemon.id);
    cartao.innerHTML = `
        <button class="botao-favoritar ${favorito ? "ativo" : ""}" aria-pressed="${favorito}"
            aria-label="Favoritar ${escaparHTML(formatarNome(pokemon.nome))}">${favorito ? "★" : "☆"}</button>
        <div class="informacoes">
            <span>${escaparHTML(formatarNome(pokemon.nome))}</span>
            <span>${formatarNumero(pokemon.id)}</span>
        </div>
        <img class="gif" alt="${escaparHTML(pokemon.nome)}" loading="lazy">
        <ul class="tipos"></ul>
        <p class="descricao">Carregando descrição...</p>
    `;

    definirImagem(cartao.querySelector(".gif"), imagensDoPokemon(pokemon.id));
    const listaTipos = cartao.querySelector(".tipos");
    pokemon.tipos.forEach((tipo) => listaTipos.appendChild(criarBadgeTipo(tipo)));

    if (observadorDescricoes) observadorDescricoes.observe(cartao);
    else carregarDescricao(cartao);

    return cartao;
}

function mostrarEsqueletos(quantidade = 12) {
    listagem.innerHTML = "";
    for (let i = 0; i < quantidade; i++) {
        const esqueleto = document.createElement("li");
        esqueleto.className = "cartao-pokemon cartao-esqueleto";
        esqueleto.innerHTML = `<div class="barra"></div><div class="circulo"></div><div class="barra curta"></div><div class="barra"></div>`;
        listagem.appendChild(esqueleto);
    }
}

function renderizarProximaPagina() {
    const proximos = estado.filtrados.slice(estado.exibidos, estado.exibidos + POR_PAGINA);
    const fragmento = document.createDocumentFragment();
    proximos.forEach((pokemon) => fragmento.appendChild(criarCartao(pokemon)));
    listagem.appendChild(fragmento);
    estado.exibidos += proximos.length;
    botaoCarregarMais.hidden = estado.exibidos >= estado.filtrados.length;
}

/* =========================================================
   BUSCA, FILTROS E ORDENAÇÃO
   ========================================================= */
function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

function aplicarFiltros(voltarAoTopo = true) {
    const { busca, tipo, geracao, favoritos, ordem } = estado.filtros;
    const termo = normalizar(busca).replace(/^#/, "");
    const ehNumero = /^\d+$/.test(termo);
    const geracaoEscolhida = GERACOES.find((g) => String(g.id) === geracao);

    let resultado = estado.indice.filter((pokemon) => {
        if (termo) {
            if (ehNumero) {
                if (!String(pokemon.id).includes(String(Number(termo)))) return false;
            } else if (!normalizar(pokemon.nome).includes(termo)
                && !normalizar(formatarNome(pokemon.nome)).includes(termo)) {
                return false;
            }
        }
        if (tipo && !pokemon.tipos.includes(tipo)) return false;
        if (geracaoEscolhida && (pokemon.id < geracaoEscolhida.inicio || pokemon.id > geracaoEscolhida.fim)) return false;
        if (favoritos && !estado.favoritos.has(pokemon.id)) return false;
        return true;
    });

    const [campo, direcao] = ordem.split("-");
    resultado.sort((a, b) => {
        const comparacao = campo === "nome" ? a.nome.localeCompare(b.nome) : a.id - b.id;
        return direcao === "desc" ? -comparacao : comparacao;
    });

    // Busca por número exato aparece primeiro (ex.: "25" mostra o Pikachu no topo)
    if (ehNumero) {
        const exato = resultado.findIndex((p) => p.id === Number(termo));
        if (exato > 0) resultado.unshift(resultado.splice(exato, 1)[0]);
    }

    estado.filtrados = resultado;
    estado.exibidos = 0;
    listagem.innerHTML = "";
    atualizarResumo();

    if (resultado.length === 0) {
        listagem.innerHTML = `
            <li class="lista-vazia">
                <img src="./src/imagens/pokeball.png" alt="">
                <p>Nenhum Pokémon encontrado.</p>
                <span>${favoritos && estado.favoritos.size === 0
                    ? "Você ainda não favoritou nenhum Pokémon. Use a estrela ☆ nos cartões."
                    : "Tente outro nome, número ou limpe os filtros."}</span>
            </li>`;
        botaoCarregarMais.hidden = true;
        return;
    }

    renderizarProximaPagina();
    if (voltarAoTopo && window.scrollY > listagem.offsetTop) {
        window.scrollTo({ top: listagem.offsetTop - 120, behavior: "smooth" });
    }
}

function atualizarResumo() {
    const total = estado.filtrados.length;
    const filtrosAtivos = estado.filtros.busca || estado.filtros.tipo || estado.filtros.geracao || estado.filtros.favoritos;
    if (filtrosAtivos) {
        resumo.textContent = `${total} de ${estado.indice.length} Pokémon encontrados`;
    } else {
        resumo.textContent = `${total} Pokémon na Pokédex`;
    }
}

function definirFiltroTipo(tipo) {
    estado.filtros.tipo = tipo;
    filtroTipo.value = tipo;
    aplicarFiltros();
}

function limparFiltros() {
    estado.filtros = { busca: "", tipo: "", geracao: "", favoritos: false, ordem: "numero-asc" };
    campoBusca.value = "";
    filtroTipo.value = "";
    filtroGeracao.value = "";
    ordenacao.value = "numero-asc";
    botaoFavoritos.setAttribute("aria-pressed", "false");
    botaoFavoritos.classList.remove("ativo");
    aplicarFiltros();
}

function preencherSelects() {
    Object.entries(TIPOS)
        .sort((a, b) => a[1].nome.localeCompare(b[1].nome))
        .forEach(([chave, info]) => filtroTipo.add(new Option(info.nome, chave)));
    GERACOES.forEach((g) => filtroGeracao.add(new Option(`${g.id}ª geração (${g.regiao})`, g.id)));
}

let temporizadorBusca;
campoBusca.addEventListener("input", () => {
    clearTimeout(temporizadorBusca);
    temporizadorBusca = setTimeout(() => {
        estado.filtros.busca = campoBusca.value;
        aplicarFiltros();
    }, 200);
});

campoBusca.addEventListener("keydown", (evento) => {
    // Enter com um único resultado abre direto os detalhes
    if (evento.key === "Enter" && estado.filtrados.length > 0) {
        // Impede que o Enter "vaze" e clique no botão que recebe o foco dentro do modal
        evento.preventDefault();
        clearTimeout(temporizadorBusca);
        estado.filtros.busca = campoBusca.value;
        aplicarFiltros();
        if (estado.filtrados.length === 1 || /^#?\d+$/.test(campoBusca.value.trim())) {
            abrirModal(estado.filtrados[0].id);
        }
    }
});

filtroTipo.addEventListener("change", () => definirFiltroTipo(filtroTipo.value));
filtroGeracao.addEventListener("change", () => {
    estado.filtros.geracao = filtroGeracao.value;
    aplicarFiltros();
});
ordenacao.addEventListener("change", () => {
    estado.filtros.ordem = ordenacao.value;
    aplicarFiltros();
});
botaoFavoritos.addEventListener("click", () => {
    estado.filtros.favoritos = !estado.filtros.favoritos;
    botaoFavoritos.setAttribute("aria-pressed", String(estado.filtros.favoritos));
    botaoFavoritos.classList.toggle("ativo", estado.filtros.favoritos);
    aplicarFiltros();
});
botaoLimpar.addEventListener("click", limparFiltros);
botaoAleatorio.addEventListener("click", () => {
    const lista = estado.filtrados.length ? estado.filtrados : estado.indice;
    if (lista.length === 0) return;
    abrirModal(lista[Math.floor(Math.random() * lista.length)].id);
});
botaoCarregarMais.addEventListener("click", renderizarProximaPagina);

document.getElementById("link-inicio").addEventListener("click", (evento) => {
    evento.preventDefault();
    limparFiltros();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- Cliques nos cartões (delegação de eventos) ---------- */
listagem.addEventListener("click", (evento) => {
    const cartao = evento.target.closest(".cartao-pokemon:not(.cartao-esqueleto)");
    if (!cartao) return;
    const id = Number(cartao.dataset.id);

    if (evento.target.closest(".botao-favoritar")) {
        alternarFavorito(id);
        return;
    }
    const badge = evento.target.closest(".tipo");
    if (badge) {
        definirFiltroTipo(badge.dataset.tipo);
        return;
    }
    abrirModal(id);
});

listagem.addEventListener("keydown", (evento) => {
    if (evento.key !== "Enter" && evento.key !== " ") return;
    const cartao = evento.target.closest(".cartao-pokemon");
    if (!cartao || evento.target !== cartao) return;
    evento.preventDefault();
    abrirModal(Number(cartao.dataset.id));
});

/* ---------- Rolagem infinita ---------- */
if ("IntersectionObserver" in window) {
    new IntersectionObserver((entradas) => {
        if (entradas[0].isIntersecting && estado.exibidos > 0 && estado.exibidos < estado.filtrados.length) {
            renderizarProximaPagina();
        }
    }, { rootMargin: "400px" }).observe(sentinela);
}

window.addEventListener("scroll", () => {
    botaoTopo.hidden = window.scrollY < 600;
}, { passive: true });
botaoTopo.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Link direto: index.html#pokemon/25 ---------- */
function abrirPeloEndereco() {
    const correspondencia = location.hash.match(/^#pokemon\/(\d+)$/);
    if (!correspondencia) return;
    const id = Number(correspondencia[1]);
    if (estado.porId.has(id)) abrirModal(id);
}
window.addEventListener("hashchange", abrirPeloEndereco);

/* =========================================================
   INICIALIZAÇÃO
   ========================================================= */
function ativarModoOffline(erro) {
    console.warn("PokeAPI indisponível, usando modo offline.", erro);
    estado.offline = true;
    estado.indice = POKEMONS_LOCAIS.map(({ id, nome, tipos }) => ({ id, nome, tipos }));
    aviso.hidden = false;
    aviso.innerHTML = `Não foi possível conectar à PokeAPI. Mostrando os ${POKEMONS_LOCAIS.length} Pokémon salvos no projeto.
        <button id="botao-tentar-novamente">Tentar novamente</button>`;
    document.getElementById("botao-tentar-novamente").addEventListener("click", iniciar);
}

async function iniciar() {
    mostrarEsqueletos();
    aviso.hidden = true;
    resumo.textContent = "Carregando Pokédex...";
    try {
        estado.indice = await carregarIndice();
        estado.offline = false;
    } catch (erro) {
        ativarModoOffline(erro);
    }
    estado.porId = new Map(estado.indice.map((p) => [p.id, p]));
    aplicarFiltros(false);
    atualizarContadorEquipe();
    abrirPeloEndereco();
}

iniciarTema();
preencherSelects();
iniciar();
