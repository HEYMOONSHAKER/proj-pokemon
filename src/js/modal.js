/* =========================================================
   MODAL DE DETALHES DO POKÉMON
   ========================================================= */

const modal = document.getElementById("modal-pokemon");
const modalConteudo = document.getElementById("modal-conteudo");
const modalNumero = document.getElementById("modal-numero");
const modalNome = document.getElementById("modal-nome");
const modalEspecie = document.getElementById("modal-especie");
const modalImagem = document.getElementById("modal-imagem");
const modalTipos = document.getElementById("modal-tipos");
const modalFavorito = document.getElementById("modal-favorito");
const modalShiny = document.getElementById("modal-shiny");
const modalSom = document.getElementById("modal-som");
const modalEquipe = document.getElementById("modal-equipe");
const modalAnterior = document.getElementById("modal-anterior");
const modalProximo = document.getElementById("modal-proximo");
const painelSobre = document.getElementById("painel-sobre");
const painelStatus = document.getElementById("painel-status");
const painelEvolucoes = document.getElementById("painel-evolucoes");
const painelFraquezas = document.getElementById("painel-fraquezas");

const estadoModal = {
    id: null,
    shiny: false,
    grito: null,
    requisicao: 0, // evita mostrar dados de um Pokémon antigo ao navegar rápido
};

const CARREGANDO = `<p class="carregando"><img src="./src/imagens/pokeball.png" alt=""> Carregando...</p>`;

/* ---------- Abrir / fechar ---------- */
function abrirModal(id) {
    const pokemon = estado.porId.get(id);
    if (!pokemon) return;
    estadoModal.id = id;
    const requisicao = ++estadoModal.requisicao;

    modalConteudo.style.setProperty("--cor-tipo", TIPOS[pokemon.tipos[0]]?.cor || "#999");
    modalNumero.textContent = formatarNumero(id);
    modalNome.textContent = formatarNome(pokemon.nome);
    modalEspecie.textContent = geracaoDoPokemon(id) ? `${geracaoDoPokemon(id).id}ª geração · ${geracaoDoPokemon(id).regiao}` : "";
    modalTipos.innerHTML = "";
    pokemon.tipos.forEach((tipo) => modalTipos.appendChild(criarBadgeTipo(tipo)));
    atualizarImagemModal();
    atualizarBotoesModal();
    atualizarNavegacao();
    renderizarFraquezas(pokemon.tipos);

    painelSobre.innerHTML = CARREGANDO;
    painelStatus.innerHTML = CARREGANDO;
    painelEvolucoes.innerHTML = CARREGANDO;
    estadoModal.grito = null;
    modalSom.disabled = true;

    if (!modal.open) {
        if (typeof modal.showModal === "function") modal.showModal();
        else modal.setAttribute("open", "");
        body.classList.add("sem-rolagem");
    }
    history.replaceState(null, "", `#pokemon/${id}`);

    carregarDetalhes(id, requisicao);
}

function fecharModal() {
    if (modal.open) modal.close();
}

modal.addEventListener("close", () => {
    body.classList.remove("sem-rolagem");
    history.replaceState(null, "", location.pathname + location.search);
    const cartao = listagem.querySelector(`.cartao-pokemon[data-id="${estadoModal.id}"]`);
    if (cartao) cartao.focus({ preventScroll: true });
});

// Clicar fora do conteúdo fecha
modal.addEventListener("click", (evento) => {
    if (evento.target === modal) fecharModal();
});

document.getElementById("modal-fechar").addEventListener("click", fecharModal);

modal.addEventListener("keydown", (evento) => {
    if (evento.key === "ArrowLeft") navegar(-1);
    if (evento.key === "ArrowRight") navegar(1);
});

/* ---------- Navegação anterior / próximo ---------- */
function listaNavegacao() {
    return estado.filtrados.some((p) => p.id === estadoModal.id) ? estado.filtrados : estado.indice;
}

function navegar(direcao) {
    const lista = listaNavegacao();
    const posicao = lista.findIndex((p) => p.id === estadoModal.id);
    const destino = lista[posicao + direcao];
    if (destino) abrirModal(destino.id);
}

function atualizarNavegacao() {
    const lista = listaNavegacao();
    const posicao = lista.findIndex((p) => p.id === estadoModal.id);
    modalAnterior.disabled = posicao <= 0;
    modalProximo.disabled = posicao === -1 || posicao >= lista.length - 1;
}

modalAnterior.addEventListener("click", () => navegar(-1));
modalProximo.addEventListener("click", () => navegar(1));

/* ---------- Botões de ação ---------- */
function atualizarImagemModal() {
    const id = estadoModal.id;
    const fontes = [artworkOficial(id, estadoModal.shiny), ...imagensDoPokemon(id, estadoModal.shiny)];
    modalImagem.alt = `${modalNome.textContent}${estadoModal.shiny ? " shiny" : ""}`;
    definirImagem(modalImagem, fontes);
}

function atualizarBotoesModal() {
    const id = estadoModal.id;
    const favorito = ehFavorito(id);
    modalFavorito.textContent = favorito ? "★ Favorito" : "☆ Favoritar";
    modalFavorito.classList.toggle("ativo", favorito);
    modalFavorito.setAttribute("aria-pressed", String(favorito));

    modalShiny.classList.toggle("ativo", estadoModal.shiny);
    modalShiny.setAttribute("aria-pressed", String(estadoModal.shiny));

    const estaNaEquipe = naEquipe(id);
    modalEquipe.textContent = estaNaEquipe ? "－ Remover da equipe" : "＋ Equipe";
    modalEquipe.classList.toggle("ativo", estaNaEquipe);
    modalEquipe.disabled = !estaNaEquipe && equipeCheia();
    modalEquipe.title = modalEquipe.disabled ? "Sua equipe já tem 6 Pokémon" : "";
}

modalFavorito.addEventListener("click", () => {
    alternarFavorito(estadoModal.id);
    atualizarBotoesModal();
});

modalShiny.addEventListener("click", () => {
    estadoModal.shiny = !estadoModal.shiny;
    atualizarImagemModal();
    atualizarBotoesModal();
});

modalSom.addEventListener("click", () => tocarSom(estadoModal.grito));

modalEquipe.addEventListener("click", () => {
    alternarEquipe(estadoModal.id);
    atualizarBotoesModal();
});

// Clicar no tipo dentro do modal filtra a lista
modalTipos.addEventListener("click", (evento) => {
    const badge = evento.target.closest(".tipo");
    if (!badge) return;
    fecharModal();
    definirFiltroTipo(badge.dataset.tipo);
});

/* ---------- Abas ---------- */
document.querySelectorAll(".aba").forEach((aba) => {
    aba.addEventListener("click", () => {
        document.querySelectorAll(".aba").forEach((a) => {
            a.classList.toggle("ativa", a === aba);
            a.setAttribute("aria-selected", String(a === aba));
        });
        document.querySelectorAll(".painel-aba").forEach((painel) => {
            painel.classList.toggle("ativo", painel.dataset.painel === aba.dataset.aba);
        });
    });
});

/* =========================================================
   CARREGAMENTO DOS DETALHES
   ========================================================= */
async function carregarDetalhes(id, requisicao) {
    try {
        const detalhes = estado.offline ? detalhesOffline(id) : await detalhesOnline(id);
        if (requisicao !== estadoModal.requisicao) return;

        modalEspecie.textContent = [detalhes.especie, modalEspecie.textContent].filter(Boolean).join(" · ");
        estadoModal.grito = detalhes.grito;
        modalSom.disabled = !detalhes.grito;
        renderizarSobre(detalhes);
        renderizarStatus(detalhes.status);

        const estagios = estado.offline ? evolucaoOffline(id) : await evolucaoOnline(detalhes.urlEvolucao);
        if (requisicao !== estadoModal.requisicao) return;
        renderizarEvolucoes(estagios);
    } catch (erro) {
        if (requisicao !== estadoModal.requisicao) return;
        console.error(erro);
        const mensagem = `<p class="erro">Não foi possível carregar os detalhes. Verifique sua conexão e tente novamente.</p>`;
        painelSobre.innerHTML = mensagem;
        painelStatus.innerHTML = mensagem;
        painelEvolucoes.innerHTML = mensagem;
    }
}

async function detalhesOnline(id) {
    const [pokemon, especie] = await Promise.all([buscarPokemon(id), buscarEspecie(id)]);
    return {
        id,
        descricao: escolherIdioma(especie.flavor_text_entries, "flavor_text"),
        especie: escolherIdioma(especie.genera, "genus"),
        altura: pokemon.height,
        peso: pokemon.weight,
        habilidades: pokemon.abilities.map((h) => ({ nome: h.ability.name, oculta: h.is_hidden })),
        status: pokemon.stats.map((s) => ({ chave: s.stat.name, valor: s.base_stat })),
        experiencia: pokemon.base_experience,
        captura: especie.capture_rate,
        genero: especie.gender_rate,
        felicidade: especie.base_happiness,
        habitat: especie.habitat ? especie.habitat.name : null,
        crescimento: especie.growth_rate ? especie.growth_rate.name : null,
        gruposOvo: (especie.egg_groups || []).map((g) => g.name),
        lendario: especie.is_legendary,
        mitico: especie.is_mythical,
        bebe: especie.is_baby,
        grito: pokemon.cries ? (pokemon.cries.latest || pokemon.cries.legacy) : null,
        urlEvolucao: especie.evolution_chain ? especie.evolution_chain.url : null,
    };
}

function detalhesOffline(id) {
    const local = LOCAIS_POR_ID.get(id);
    const chaves = Object.keys(NOMES_STATUS);
    return {
        id,
        descricao: local.descricao,
        especie: "",
        altura: local.altura,
        peso: local.peso,
        habilidades: local.habilidades.map(([nome, oculta]) => ({ nome, oculta })),
        status: local.status.map((valor, i) => ({ chave: chaves[i], valor })),
        grito: null,
        urlEvolucao: null,
    };
}

/* ---------- Aba Sobre ---------- */
function textoGenero(taxa) {
    if (taxa === undefined || taxa === null) return null;
    if (taxa === -1) return "Sem gênero";
    const femea = (taxa / 8) * 100;
    return `♂ ${100 - femea}% · ♀ ${femea}%`;
}

function renderizarSobre(d) {
    const linhas = [
        ["Altura", `${(d.altura / 10).toLocaleString("pt-BR")} m`],
        ["Peso", `${(d.peso / 10).toLocaleString("pt-BR")} kg`],
        ["Habilidades", d.habilidades.map((h) =>
            `${escaparHTML(formatarTermo(h.nome))}${h.oculta ? ' <small class="oculta">(oculta)</small>' : ""}`).join("<br>")],
        ["Gênero", textoGenero(d.genero)],
        ["Exp. base", d.experiencia],
        ["Taxa de captura", d.captura !== undefined ? `${d.captura} / 255` : null],
        ["Felicidade base", d.felicidade],
        ["Habitat", d.habitat ? formatarTermo(d.habitat) : null],
        ["Crescimento", d.crescimento ? formatarTermo(d.crescimento) : null],
        ["Grupos de ovo", d.gruposOvo && d.gruposOvo.length ? d.gruposOvo.map(formatarTermo).join(", ") : null],
    ].filter(([, valor]) => valor !== null && valor !== undefined && valor !== "");

    const selos = [];
    if (d.lendario) selos.push('<span class="selo lendario">Lendário</span>');
    if (d.mitico) selos.push('<span class="selo mitico">Mítico</span>');
    if (d.bebe) selos.push('<span class="selo bebe">Bebê</span>');

    painelSobre.innerHTML = `
        ${selos.length ? `<div class="selos">${selos.join("")}</div>` : ""}
        <p class="modal-descricao">${escaparHTML(d.descricao || "Sem descrição disponível.")}</p>
        <dl class="tabela-dados">
            ${linhas.map(([rotulo, valor]) => `<dt>${rotulo}</dt><dd>${valor}</dd>`).join("")}
        </dl>
        ${estado.offline ? '<p class="dica">Modo offline: alguns dados não estão disponíveis.</p>' : ""}
    `;
}

/* ---------- Aba Status ---------- */
function corDoStatus(valor) {
    if (valor < 50) return "#f34444";
    if (valor < 80) return "#ff7f0f";
    if (valor < 100) return "#ffdd57";
    if (valor < 130) return "#a0e515";
    return "#23cd5e";
}

function renderizarStatus(status) {
    const total = status.reduce((soma, s) => soma + s.valor, 0);
    painelStatus.innerHTML = `
        <ul class="lista-status">
            ${status.map((s) => `
                <li>
                    <span class="nome-status">${NOMES_STATUS[s.chave] || formatarTermo(s.chave)}</span>
                    <span class="valor-status">${s.valor}</span>
                    <span class="barra-status"><span style="width:${Math.min(100, (s.valor / 255) * 100)}%;background:${corDoStatus(s.valor)}"></span></span>
                </li>`).join("")}
            <li class="total-status">
                <span class="nome-status">Total</span>
                <span class="valor-status">${total}</span>
                <span></span>
            </li>
        </ul>
    `;
}

/* ---------- Aba Evoluções ---------- */
function nomeItem(item) {
    return ITENS[item] || formatarTermo(item);
}

function descreverGatilho(detalhes) {
    if (!detalhes) return "";
    const partes = [];
    const gatilho = detalhes.trigger ? detalhes.trigger.name : "";

    if (gatilho === "level-up") {
        if (detalhes.min_level) partes.push(`Nv. ${detalhes.min_level}`);
        else if (detalhes.min_happiness) partes.push("Amizade alta");
        else if (detalhes.min_affection) partes.push("Afeto alto");
        else if (detalhes.known_move) partes.push(`Sabendo ${formatarTermo(detalhes.known_move.name)}`);
        else if (detalhes.known_move_type) partes.push(`Golpe tipo ${TIPOS[detalhes.known_move_type.name]?.nome || detalhes.known_move_type.name}`);
        else if (detalhes.location) partes.push("Em local especial");
        else partes.push("Subir de nível");
    } else if (gatilho === "use-item" && detalhes.item) {
        partes.push(nomeItem(detalhes.item.name));
    } else if (gatilho === "trade") {
        partes.push("Troca");
        if (detalhes.trade_species) partes.push(`por ${formatarNome(detalhes.trade_species.name)}`);
    } else if (gatilho) {
        partes.push(formatarTermo(gatilho));
    }

    if (detalhes.held_item) partes.push(`segurando ${nomeItem(detalhes.held_item.name)}`);
    if (detalhes.time_of_day === "day") partes.push("(dia)");
    if (detalhes.time_of_day === "night") partes.push("(noite)");
    if (detalhes.gender === 1) partes.push("(♀)");
    if (detalhes.gender === 2) partes.push("(♂)");
    return partes.join(" ");
}

async function evolucaoOnline(url) {
    if (!url) return [];
    const dados = await buscarCadeiaEvolutiva(url);
    const estagios = [];
    (function percorrer(no, nivel) {
        if (!estagios[nivel]) estagios[nivel] = [];
        const id = idDaUrl(no.species.url);
        estagios[nivel].push({
            id,
            nome: no.species.name,
            gatilho: nivel === 0 ? "" : descreverGatilho(no.evolution_details[0]),
        });
        no.evolves_to.forEach((filho) => percorrer(filho, nivel + 1));
    })(dados.chain, 0);
    return estagios;
}

function evolucaoOffline(id) {
    const cadeia = EVOLUCOES_LOCAIS.find((c) => c.some(([idCadeia]) => idCadeia === id));
    if (!cadeia) return [];
    return cadeia.map(([idCadeia, gatilho]) => [{
        id: idCadeia,
        nome: LOCAIS_POR_ID.get(idCadeia).nome,
        gatilho: gatilho || "",
    }]);
}

function renderizarEvolucoes(estagios) {
    if (estagios.length <= 1) {
        painelEvolucoes.innerHTML = `<p class="dica centro">Este Pokémon não evolui.</p>`;
        return;
    }

    painelEvolucoes.innerHTML = "";
    const cadeia = document.createElement("div");
    cadeia.className = "cadeia-evolutiva";

    estagios.forEach((estagio, nivel) => {
        const coluna = document.createElement("div");
        coluna.className = "estagio";
        estagio.forEach((membro) => {
            const disponivel = estado.porId.has(membro.id);
            const item = document.createElement(disponivel ? "button" : "div");
            item.className = `membro-evolucao ${membro.id === estadoModal.id ? "atual" : ""}`;
            item.innerHTML = `
                ${nivel > 0 ? `<span class="gatilho">→ ${escaparHTML(membro.gatilho)}</span>` : ""}
                <img alt="${escaparHTML(membro.nome)}" loading="lazy">
                <span class="nome-evolucao">${escaparHTML(formatarNome(membro.nome))}</span>
                <span class="numero-evolucao">${formatarNumero(membro.id)}</span>
            `;
            definirImagem(item.querySelector("img"), imagensDoPokemon(membro.id, estadoModal.shiny));
            if (disponivel) item.addEventListener("click", () => abrirModal(membro.id));
            coluna.appendChild(item);
        });
        cadeia.appendChild(coluna);
    });

    painelEvolucoes.appendChild(cadeia);
}

/* ---------- Aba Fraquezas ---------- */
function renderizarFraquezas(tipos) {
    const multiplicadores = calcularMultiplicadores(tipos);
    const grupos = [
        { titulo: "Fraco contra", filtro: (v) => v > 1, classe: "fraco" },
        { titulo: "Resistente a", filtro: (v) => v > 0 && v < 1, classe: "resistente" },
        { titulo: "Imune a", filtro: (v) => v === 0, classe: "imune" },
    ];

    painelFraquezas.innerHTML = grupos.map((grupo) => {
        const itens = Object.entries(multiplicadores)
            .filter(([, valor]) => grupo.filtro(valor))
            .sort((a, b) => (grupo.classe === "fraco" ? b[1] - a[1] : a[1] - b[1]));
        if (itens.length === 0) return "";
        return `
            <h3 class="subtitulo">${grupo.titulo}</h3>
            <ul class="grade-tipos ${grupo.classe}">
                ${itens.map(([tipo, valor]) => `
                    <li class="tipo ${TIPOS[tipo].classe}">${TIPOS[tipo].nome}<b>${textoMultiplicador(valor)}</b></li>
                `).join("")}
            </ul>`;
    }).join("") + `<p class="dica">Dano recebido de golpes de cada tipo, considerando os tipos deste Pokémon.</p>`;
}
