const NOMES_MASCULINOS = [
    "João", "Lucas", "Gabriel", "Mateus", "Rafael", "Pedro", "Bruno", "Felipe", "Thiago", "Enzo"
];

const NOMES_FEMININOS = [
    "Maria", "Ana", "Júlia", "Beatriz", "Camila", "Mariana", "Larissa", "Fernanda", "Sofia", "Helena"
];

const NOMES_NEUTROS = [
    "Alex", "Ariel", "Sam", "Cris", "Duda", "Gabi", "Rafa", "Dani", "Noah", "Sasha"
];

const SOBRENOMES = [
    "Silva", "Santos", "Oliveira", "Souza", "Pereira", "Costa", "Rodrigues", "Almeida", "Nascimento", "Lima", "Ferreira", "Ribeiro"
];

export const ORIGENS_PERSONAGEM = {
    equilibrado: {
        nome: "Equilibrado",
        descricao: "Atributos balanceados para qualquer caminho.",
        bonus: {}
    },
    estudioso: {
        nome: "Mente Curiosa",
        descricao: "+15 Inteligência, +10 Sabedoria, -5 Agilidade.",
        bonus: { inteligencia: 15, sabedoria: 10, agilidade: -5 }
    },
    atletico: {
        nome: "Energia de Sobra",
        descricao: "+15 Vitalidade, +10 Força, +10 Agilidade.",
        bonus: { vitalidade: 15, forca: 10, agilidade: 10 }
    },
    carismatico: {
        nome: "Alma Social",
        descricao: "+15 Carisma, +10 Aparência, +10 Felicidade.",
        bonus: { carisma: 15, aparencia: 10, felicidade: 10 }
    }
};

function sortearItem(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

function clampInicial(valor) {
    return Math.max(0, Math.min(100, valor));
}

function randEntre(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function gerarNomeAleatorio(genero = "masculino") {
    let pool = NOMES_MASCULINOS;
    if (genero === "feminino") pool = NOMES_FEMININOS;
    else if (genero === "neutro") pool = NOMES_NEUTROS;

    return `${sortearItem(pool)} ${sortearItem(SOBRENOMES)}`;
}

export function criarNovoPersonagem({
    nome = "",
    genero = "masculino",
    origem = "equilibrado",
    atributosCustom = null
} = {}) {
    const origemConfig = ORIGENS_PERSONAGEM[origem] ?? ORIGENS_PERSONAGEM.equilibrado;
    const bonus = origemConfig.bonus;
    const nomeFinal = nome.trim() || gerarNomeAleatorio(genero);

    const base = {
        forca: atributosCustom?.forca ?? randEntre(10, 25),
        vitalidade: atributosCustom?.vitalidade ?? randEntre(45, 70),
        agilidade: atributosCustom?.agilidade ?? randEntre(10, 25),
        carisma: atributosCustom?.carisma ?? randEntre(35, 65),
        resiliencia: atributosCustom?.resiliencia ?? randEntre(40, 65),
        sabedoria: atributosCustom?.sabedoria ?? randEntre(35, 60),
        inteligencia: atributosCustom?.inteligencia ?? randEntre(45, 75),
        saude: atributosCustom?.saude ?? randEntre(85, 100),
        estresse: 0,
        aparencia: atributosCustom?.aparencia ?? randEntre(40, 75),
        felicidade: atributosCustom?.felicidade ?? randEntre(60, 85)
    };

    if (!atributosCustom) {
        for (const [chave, delta] of Object.entries(bonus)) {
            if (typeof base[chave] === "number") {
                base[chave] = clampInicial(base[chave] + delta);
            }
        }
    }

    return {
        nome: nomeFinal,
        genero,
        origem,
        idade: 0,

        // Variáveis do personagem
        dinheiro: 0,
        acoesRestantes: 3,
        maxAcoesAno: 3,

        // Atributos Base
        forca: clampInicial(base.forca),
        vitalidade: clampInicial(base.vitalidade),
        agilidade: clampInicial(base.agilidade),
        carisma: clampInicial(base.carisma),
        resiliencia: clampInicial(base.resiliencia),
        sabedoria: clampInicial(base.sabedoria),
        inteligencia: clampInicial(base.inteligencia),

        // Atributos Derivados
        saude: clampInicial(base.saude),
        estresse: clampInicial(base.estresse),
        aparencia: clampInicial(base.aparencia),

        // Atributos Ocultos
        felicidade: clampInicial(base.felicidade),
        educacaoFormal: 0,
        desempenhoEscolar: 65,
        educacaoAtual: null,
        cursosConcluidos: [],
        carreira: null,
        aposentado: false,
        pensaoAnual: 0,
        bens: [],
        investimentos: {
            rendaFixa: 0,
            acoes: 0
        },
        relacionamentoPais: randEntre(60, 90),
        ambicao: randEntre(30, 65),
        etica: randEntre(40, 70),
        rebeldia: randEntre(15, 45),
        fama: 0,
        historicoEventos: [],
        flags: {}
    };
}

export const personagem = criarNovoPersonagem({ nome: "João Silva", genero: "masculino" });
