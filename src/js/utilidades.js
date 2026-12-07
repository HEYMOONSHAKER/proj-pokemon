/* =========================================================
   FUNÇÕES AUXILIARES
   ========================================================= */

function formatarNome(nome) {
    if (NOMES_ESPECIAIS[nome]) return NOMES_ESPECIAIS[nome];
    return nome
        .split("-")
        .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
        .join(" ");
}

function formatarNumero(id) {
    return `#${String(id).padStart(3, "0")}`;
}

function formatarTermo(termo) {
    return termo
        .split("-")
        .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
        .join(" ");
}

function geracaoDoPokemon(id) {
    return GERACOES.find((g) => id >= g.inicio && id <= g.fim);
}

function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

/** Cria o <li class="tipo ..."> igual ao do projeto original. */
function criarBadgeTipo(tipo, tag = "li") {
    const info = TIPOS[tipo];
    const elemento = document.createElement(tag);
    elemento.className = `tipo ${info ? info.classe : ""}`;
    elemento.textContent = info ? info.nome : formatarTermo(tipo);
    elemento.dataset.tipo = tipo;
    elemento.title = `Filtrar por ${elemento.textContent}`;
    return elemento;
}

/** Escolhe o texto em português; se não existir, usa inglês. */
function escolherIdioma(entradas, campo) {
    if (!entradas || entradas.length === 0) return "";
    const portugues = entradas.filter((e) => e.language.name.toLowerCase().startsWith("pt"));
    const ingles = entradas.filter((e) => e.language.name === "en");
    const escolhida = (portugues.length ? portugues : ingles).pop();
    if (!escolhida) return "";
    return escolhida[campo].replace(/[\f\n\r­]+/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Calcula quanto dano cada tipo atacante causa em um Pokémon
 * com os tipos informados. Retorna { tipoAtacante: multiplicador }.
 */
function calcularMultiplicadores(tiposDefensor) {
    const resultado = {};
    Object.keys(TIPOS).forEach((atacante) => {
        resultado[atacante] = tiposDefensor.reduce((total, defensor) => {
            const valor = EFETIVIDADE[atacante][defensor];
            return total * (valor === undefined ? 1 : valor);
        }, 1);
    });
    return resultado;
}

function textoMultiplicador(valor) {
    const mapa = { 0: "0x", 0.25: "¼x", 0.5: "½x", 2: "2x", 4: "4x" };
    return mapa[valor] ?? `${valor}x`;
}

function tocarSom(url) {
    if (!url) return;
    const audio = new Audio(url);
    audio.volume = 0.4;
    audio.play().catch(() => {});
}
