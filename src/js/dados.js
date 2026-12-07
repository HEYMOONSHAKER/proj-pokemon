/* =========================================================
   DADOS FIXOS DA POKÉDEX
   Tipos, gerações, tabela de efetividade e dados offline
   ========================================================= */

// Nome da API (inglês) -> classe CSS e nome em português
const TIPOS = {
    normal:   { classe: "normal",    nome: "Normal",    cor: "#a8a77a" },
    fire:     { classe: "fogo",      nome: "Fogo",      cor: "#ee8130" },
    water:    { classe: "agua",      nome: "Água",      cor: "#6390f0" },
    electric: { classe: "eletrico",  nome: "Elétrico",  cor: "#f7d02c" },
    grass:    { classe: "grama",     nome: "Grama",     cor: "#7ac74c" },
    ice:      { classe: "gelo",      nome: "Gelo",      cor: "#96d9d6" },
    fighting: { classe: "lutador",   nome: "Lutador",   cor: "#c22e28" },
    poison:   { classe: "veneno",    nome: "Veneno",    cor: "#a33ea1" },
    ground:   { classe: "terrestre", nome: "Terrestre", cor: "#e2bf65" },
    flying:   { classe: "voador",    nome: "Voador",    cor: "#a98ff3" },
    psychic:  { classe: "psiquico",  nome: "Psíquico",  cor: "#f95587" },
    bug:      { classe: "inseto",    nome: "Inseto",    cor: "#a6b91a" },
    rock:     { classe: "pedra",     nome: "Pedra",     cor: "#b6a136" },
    ghost:    { classe: "fantasma",  nome: "Fantasma",  cor: "#735797" },
    dragon:   { classe: "dragao",    nome: "Dragão",    cor: "#6f35fc" },
    dark:     { classe: "sombrio",   nome: "Sombrio",   cor: "#705746" },
    steel:    { classe: "aco",       nome: "Aço",       cor: "#b7b7ce" },
    fairy:    { classe: "fada",      nome: "Fada",      cor: "#d685ad" },
};

const GERACOES = [
    { id: 1, regiao: "Kanto",  inicio: 1,   fim: 151 },
    { id: 2, regiao: "Johto",  inicio: 152, fim: 251 },
    { id: 3, regiao: "Hoenn",  inicio: 252, fim: 386 },
    { id: 4, regiao: "Sinnoh", inicio: 387, fim: 493 },
    { id: 5, regiao: "Unova",  inicio: 494, fim: 649 },
    { id: 6, regiao: "Kalos",  inicio: 650, fim: 721 },
    { id: 7, regiao: "Alola",  inicio: 722, fim: 809 },
    { id: 8, regiao: "Galar",  inicio: 810, fim: 905 },
    { id: 9, regiao: "Paldea", inicio: 906, fim: 1025 },
];

const TOTAL_POKEMON = 1025;

// Multiplicador de dano: TIPO ATACANTE -> { tipo defensor: multiplicador }
// Só aparecem os valores diferentes de 1x
const EFETIVIDADE = {
    normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
    fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
    electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
    fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
    poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
    bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
    dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
    dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
    steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
    fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

const NOMES_STATUS = {
    "hp": "HP",
    "attack": "Ataque",
    "defense": "Defesa",
    "special-attack": "Atq. Esp.",
    "special-defense": "Def. Esp.",
    "speed": "Velocidade",
};

// Nomes que não seguem a regra simples de formatação
const NOMES_ESPECIAIS = {
    "nidoran-f": "Nidoran♀", "nidoran-m": "Nidoran♂", "mr-mime": "Mr. Mime",
    "mime-jr": "Mime Jr.", "mr-rime": "Mr. Rime", "farfetchd": "Farfetch'd",
    "sirfetchd": "Sirfetch'd", "type-null": "Type: Null", "ho-oh": "Ho-Oh",
    "porygon-z": "Porygon-Z", "jangmo-o": "Jangmo-o", "hakamo-o": "Hakamo-o",
    "kommo-o": "Kommo-o", "flabebe": "Flabébé", "wo-chien": "Wo-Chien",
    "chien-pao": "Chien-Pao", "ting-lu": "Ting-Lu", "chi-yu": "Chi-Yu",
};

// Itens de evolução mais comuns, em português
const ITENS = {
    "fire-stone": "Pedra do Fogo", "water-stone": "Pedra da Água", "thunder-stone": "Pedra do Trovão",
    "leaf-stone": "Pedra da Folha", "moon-stone": "Pedra da Lua", "sun-stone": "Pedra do Sol",
    "shiny-stone": "Pedra Brilhante", "dusk-stone": "Pedra do Crepúsculo", "dawn-stone": "Pedra da Alvorada",
    "ice-stone": "Pedra de Gelo", "kings-rock": "Pedra do Rei", "metal-coat": "Revestimento Metálico",
    "dragon-scale": "Escama de Dragão", "upgrade": "Up-Grade", "dubious-disc": "Disco Duvidoso",
    "linking-cord": "Cordão de Ligação", "oval-stone": "Pedra Oval", "razor-claw": "Garra Afiada",
    "razor-fang": "Presa Afiada", "protector": "Protetor", "electirizer": "Eletrizador",
    "magmarizer": "Magmarizador", "reaper-cloth": "Pano Sombrio", "sweet-apple": "Maçã Doce",
    "tart-apple": "Maçã Azeda", "cracked-pot": "Bule Rachado", "chipped-pot": "Bule Lascado",
};

/* ---------------------------------------------------------
   Modo offline: os 15 Pokémon que já tinham GIF no projeto.
   Usados quando a PokeAPI não responde, e as GIFs locais
   continuam sendo usadas mesmo com a API online.
   --------------------------------------------------------- */
const POKEMONS_LOCAIS = [
    { id: 1, nome: "bulbasaur", tipos: ["grass", "poison"], altura: 7, peso: 69,
      status: [45, 49, 49, 65, 65, 45], habilidades: [["overgrow", false], ["chlorophyll", true]],
      descricao: "There is a plant seed on its back right from the day this Pokémon is born. The seed slowly grows larger." },
    { id: 2, nome: "ivysaur", tipos: ["grass", "poison"], altura: 10, peso: 130,
      status: [60, 62, 63, 80, 80, 60], habilidades: [["overgrow", false], ["chlorophyll", true]],
      descricao: "When the bulb on its back grows large, it appears to lose the ability to stand on its hind legs." },
    { id: 3, nome: "venusaur", tipos: ["grass", "poison"], altura: 20, peso: 1000,
      status: [80, 82, 83, 100, 100, 80], habilidades: [["overgrow", false], ["chlorophyll", true]],
      descricao: "Its plant blooms when it is absorbing solar energy. It stays on the move to seek sunlight." },
    { id: 4, nome: "charmander", tipos: ["fire"], altura: 6, peso: 85,
      status: [39, 52, 43, 60, 50, 65], habilidades: [["blaze", false], ["solar-power", true]],
      descricao: "It has a preference for hot things. When it rains, steam is said to spout from the tip of its tail." },
    { id: 5, nome: "charmeleon", tipos: ["fire"], altura: 11, peso: 190,
      status: [58, 64, 58, 80, 65, 80], habilidades: [["blaze", false], ["solar-power", true]],
      descricao: "It has a barbaric nature. In battle, it whips its fiery tail around and slashes away with sharp claws." },
    { id: 6, nome: "charizard", tipos: ["fire", "flying"], altura: 17, peso: 905,
      status: [78, 84, 78, 109, 85, 100], habilidades: [["blaze", false], ["solar-power", true]],
      descricao: "It spits fire that is hot enough to melt boulders. It may cause forest fires by blowing flames." },
    { id: 7, nome: "squirtle", tipos: ["water"], altura: 5, peso: 90,
      status: [44, 48, 65, 50, 64, 43], habilidades: [["torrent", false], ["rain-dish", true]],
      descricao: "When it retracts its long neck into its shell, it squirts out water with vigorous force." },
    { id: 8, nome: "wartortle", tipos: ["water"], altura: 10, peso: 225,
      status: [59, 63, 80, 65, 80, 58], habilidades: [["torrent", false], ["rain-dish", true]],
      descricao: "It is recognized as a symbol of longevity. If its shell has algae on it, that Wartortle is very old." },
    { id: 9, nome: "blastoise", tipos: ["water"], altura: 16, peso: 855,
      status: [79, 83, 100, 85, 105, 78], habilidades: [["torrent", false], ["rain-dish", true]],
      descricao: "It crushes its foe under its heavy body to cause fainting. In a pinch, it will withdraw inside its shell." },
    { id: 10, nome: "caterpie", tipos: ["bug"], altura: 3, peso: 29,
      status: [45, 30, 35, 20, 20, 45], habilidades: [["shield-dust", false], ["run-away", true]],
      descricao: "For protection, it releases a horrible stench from the antenna on its head to drive away enemies." },
    { id: 11, nome: "metapod", tipos: ["bug"], altura: 7, peso: 99,
      status: [50, 20, 55, 25, 25, 30], habilidades: [["shed-skin", false]],
      descricao: "It is waiting for the moment to evolve. At this stage, it can only harden, so it remains motionless to avoid attack." },
    { id: 12, nome: "butterfree", tipos: ["bug", "flying"], altura: 11, peso: 320,
      status: [60, 45, 50, 90, 80, 70], habilidades: [["compound-eyes", false], ["tinted-lens", true]],
      descricao: "In battle, it flaps its wings at great speed to release highly toxic dust into the air." },
    { id: 13, nome: "weedle", tipos: ["bug", "poison"], altura: 3, peso: 32,
      status: [40, 35, 30, 20, 20, 50], habilidades: [["shield-dust", false], ["run-away", true]],
      descricao: "Um pequeno inseto com um ferrão venenoso na cabeça. Vive escondido entre as folhas das quais se alimenta." },
    { id: 14, nome: "kakuna", tipos: ["bug", "poison"], altura: 6, peso: 100,
      status: [45, 25, 50, 25, 25, 35], habilidades: [["shed-skin", false]],
      descricao: "Quase não se move. Fica preso aos galhos enquanto seu corpo se transforma dentro da casca dura." },
    { id: 15, nome: "beedrill", tipos: ["bug", "poison"], altura: 10, peso: 295,
      status: [65, 90, 40, 45, 80, 75], habilidades: [["swarm", false], ["sniper", true]],
      descricao: "Voa em alta velocidade e ataca com os grandes ferrões venenosos das patas dianteiras e da cauda." },
];

// Cadeias evolutivas offline: [id, gatilho para chegar nele]
const EVOLUCOES_LOCAIS = [
    [[1, null], [2, "Nv. 16"], [3, "Nv. 32"]],
    [[4, null], [5, "Nv. 16"], [6, "Nv. 36"]],
    [[7, null], [8, "Nv. 16"], [9, "Nv. 36"]],
    [[10, null], [11, "Nv. 7"], [12, "Nv. 10"]],
    [[13, null], [14, "Nv. 7"], [15, "Nv. 10"]],
];
