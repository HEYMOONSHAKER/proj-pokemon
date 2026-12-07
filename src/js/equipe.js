/* =========================================================
   MINHA EQUIPE (até 6 Pokémon, salva no navegador)
   ========================================================= */

const TAMANHO_EQUIPE = 6;
let equipe = (lerArmazenamento("pokedex:equipe") || []).slice(0, TAMANHO_EQUIPE);

const painelEquipe = document.getElementById("painel-equipe");
const slotsEquipe = document.getElementById("slots-equipe");
const analiseEquipe = document.getElementById("analise-equipe");
const contadorEquipe = document.getElementById("contador-equipe");

function naEquipe(id) {
    return equipe.includes(id);
}

function equipeCheia() {
    return equipe.length >= TAMANHO_EQUIPE;
}

function salvarEquipe() {
    salvarArmazenamento("pokedex:equipe", equipe);
    atualizarContadorEquipe();
    if (painelEquipe.open) renderizarEquipe();
}

function alternarEquipe(id) {
    if (naEquipe(id)) {
        equipe = equipe.filter((membro) => membro !== id);
    } else if (!equipeCheia()) {
        equipe.push(id);
    }
    salvarEquipe();
}

function atualizarContadorEquipe() {
    // Remove Pokémon que não existem no índice atual (ex.: modo offline)
    const validos = equipe.filter((id) => estado.porId.has(id));
    contadorEquipe.textContent = `${validos.length}/${TAMANHO_EQUIPE}`;
}

function membrosDaEquipe() {
    return equipe.map((id) => estado.porId.get(id)).filter(Boolean);
}

function renderizarEquipe() {
    const membros = membrosDaEquipe();
    slotsEquipe.innerHTML = "";

    for (let i = 0; i < TAMANHO_EQUIPE; i++) {
        const membro = membros[i];
        const slot = document.createElement("li");
        slot.className = `slot ${membro ? "ocupado" : "vazio"}`;

        if (membro) {
            slot.style.setProperty("--cor-tipo", TIPOS[membro.tipos[0]]?.cor || "#999");
            slot.innerHTML = `
                <button class="remover-membro" aria-label="Remover ${escaparHTML(formatarNome(membro.nome))}">✕</button>
                <button class="abrir-membro">
                    <img alt="${escaparHTML(membro.nome)}">
                    <span class="nome-evolucao">${escaparHTML(formatarNome(membro.nome))}</span>
                    <span class="mini-tipos">${membro.tipos.map((t) => `<i class="tipo ${TIPOS[t].classe}">${TIPOS[t].nome}</i>`).join("")}</span>
                </button>`;
            definirImagem(slot.querySelector("img"), imagensDoPokemon(membro.id));
            slot.querySelector(".remover-membro").addEventListener("click", () => alternarEquipe(membro.id));
            slot.querySelector(".abrir-membro").addEventListener("click", () => {
                painelEquipe.close();
                abrirModal(membro.id);
            });
        } else {
            slot.innerHTML = `<img src="./src/imagens/pokeball.png" alt=""><span>Vazio</span>`;
        }
        slotsEquipe.appendChild(slot);
    }

    renderizarAnaliseEquipe(membros);
}

function renderizarAnaliseEquipe(membros) {
    if (membros.length === 0) {
        analiseEquipe.innerHTML = `<p class="dica centro">Adicione Pokémon pelo botão "＋ Equipe" nos detalhes de cada um.</p>`;
        return;
    }

    const tabelas = membros.map((m) => calcularMultiplicadores(m.tipos));
    const linhas = Object.keys(TIPOS).map((tipo) => {
        const fracos = tabelas.filter((t) => t[tipo] > 1).length;
        const resistentes = tabelas.filter((t) => t[tipo] < 1).length;
        return { tipo, fracos, resistentes };
    });

    const perigos = linhas.filter((l) => l.fracos >= 2 && l.fracos > l.resistentes);

    analiseEquipe.innerHTML = `
        ${perigos.length
            ? `<p class="alerta-equipe">⚠ Pontos fracos: ${perigos.map((p) => TIPOS[p.tipo].nome).join(", ")}</p>`
            : `<p class="alerta-equipe ok">✔ Nenhum tipo atinge vários membros sem resistência na equipe.</p>`}
        <ul class="grade-analise">
            ${linhas.map((l) => `
                <li class="${perigos.includes(l) ? "perigo" : ""}">
                    <span class="tipo ${TIPOS[l.tipo].classe}">${TIPOS[l.tipo].nome}</span>
                    <span class="contagem fraco" title="Membros fracos">${l.fracos} fraco${l.fracos === 1 ? "" : "s"}</span>
                    <span class="contagem resistente" title="Membros resistentes ou imunes">${l.resistentes} resist.</span>
                </li>`).join("")}
        </ul>`;
}

document.getElementById("botao-equipe").addEventListener("click", () => {
    renderizarEquipe();
    painelEquipe.showModal();
    body.classList.add("sem-rolagem");
});

document.getElementById("equipe-fechar").addEventListener("click", () => painelEquipe.close());
painelEquipe.addEventListener("click", (evento) => {
    if (evento.target === painelEquipe) painelEquipe.close();
});
painelEquipe.addEventListener("close", () => {
    if (!modal.open) body.classList.remove("sem-rolagem");
});

document.getElementById("equipe-limpar").addEventListener("click", () => {
    equipe = [];
    salvarEquipe();
});
