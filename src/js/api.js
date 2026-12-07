/* =========================================================
   COMUNICAÇÃO COM A POKEAPI (com cache)
   ========================================================= */

const URL_API = "https://pokeapi.co/api/v2";
const URL_SPRITES = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
const CHAVE_INDICE = "pokedex:indice:v2";
const VALIDADE_INDICE = 7 * 24 * 60 * 60 * 1000; // 7 dias

const cacheRequisicoes = new Map();

function buscarJSON(url) {
    if (!cacheRequisicoes.has(url)) {
        const promessa = fetch(url).then((resposta) => {
            if (!resposta.ok) throw new Error(`Erro ${resposta.status} em ${url}`);
            return resposta.json();
        });
        // Se falhar, remove do cache para permitir nova tentativa
        promessa.catch(() => cacheRequisicoes.delete(url));
        cacheRequisicoes.set(url, promessa);
    }
    return cacheRequisicoes.get(url);
}

function idDaUrl(url) {
    return Number(url.split("/").filter(Boolean).pop());
}

function lerArmazenamento(chave) {
    try {
        return JSON.parse(localStorage.getItem(chave));
    } catch {
        return null;
    }
}

function salvarArmazenamento(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
        /* armazenamento cheio ou bloqueado: segue sem cache */
    }
}

/**
 * Monta o índice com todos os Pokémon: id, nome e tipos.
 * São só 19 requisições (1 lista + 18 tipos), então a busca e
 * os filtros funcionam sem precisar baixar cada Pokémon.
 */
async function carregarIndice() {
    const salvo = lerArmazenamento(CHAVE_INDICE);
    if (salvo && Date.now() - salvo.data < VALIDADE_INDICE) {
        return salvo.pokemons;
    }

    const lista = await buscarJSON(`${URL_API}/pokemon-species?limit=${TOTAL_POKEMON}`);
    const pokemons = lista.results
        .map((especie) => ({ id: idDaUrl(especie.url), nome: especie.name, tipos: [] }))
        .filter((p) => p.id <= TOTAL_POKEMON)
        .sort((a, b) => a.id - b.id);

    const porId = new Map(pokemons.map((p) => [p.id, p]));
    const slots = new Map();

    const respostasTipos = await Promise.all(
        Object.keys(TIPOS).map((tipo) => buscarJSON(`${URL_API}/type/${tipo}`))
    );

    respostasTipos.forEach((dadosTipo) => {
        dadosTipo.pokemon.forEach(({ pokemon, slot }) => {
            const id = idDaUrl(pokemon.url);
            if (!porId.has(id)) return;
            if (!slots.has(id)) slots.set(id, []);
            slots.get(id).push({ tipo: dadosTipo.name, slot });
        });
    });

    slots.forEach((lista, id) => {
        porId.get(id).tipos = lista.sort((a, b) => a.slot - b.slot).map((t) => t.tipo);
    });

    salvarArmazenamento(CHAVE_INDICE, { data: Date.now(), pokemons });
    return pokemons;
}

async function buscarPokemon(id) {
    return buscarJSON(`${URL_API}/pokemon/${id}`);
}

async function buscarEspecie(id) {
    return buscarJSON(`${URL_API}/pokemon-species/${id}`);
}

async function buscarCadeiaEvolutiva(url) {
    return buscarJSON(url);
}

/* ---------- Imagens ---------- */

const LOCAIS_POR_ID = new Map(POKEMONS_LOCAIS.map((p) => [p.id, p]));

/** Lista de imagens em ordem de preferência (a próxima é usada se a anterior falhar). */
function imagensDoPokemon(id, shiny = false) {
    const pasta = shiny ? "shiny/" : "";
    const lista = [];
    if (!shiny && LOCAIS_POR_ID.has(id)) {
        lista.push(`./src/imagens/${LOCAIS_POR_ID.get(id).nome}.gif`);
    }
    lista.push(`${URL_SPRITES}/other/showdown/${pasta}${id}.gif`);
    lista.push(`${URL_SPRITES}/other/official-artwork/${pasta}${id}.png`);
    lista.push(`${URL_SPRITES}/${pasta}${id}.png`);
    return lista;
}

function artworkOficial(id, shiny = false) {
    return `${URL_SPRITES}/other/official-artwork/${shiny ? "shiny/" : ""}${id}.png`;
}

/** Aplica a imagem em um <img> com fallback automático. */
function definirImagem(img, fontes) {
    let indice = 0;
    img.onerror = () => {
        indice++;
        if (indice < fontes.length) {
            img.src = fontes[indice];
        } else {
            img.onerror = null;
            img.src = "./src/imagens/pokeball.png";
        }
    };
    img.src = fontes[0];
}
