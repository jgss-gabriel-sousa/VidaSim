import { extrairSobrenome, gerarNomeComSobrenome } from "./namesData.js";

function randEntre(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function gerarIdNpc() {
    return `npc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function gerarFamiliaInicial(nomePersonagem) {
    const sobrenome = extrairSobrenome(nomePersonagem);
    const familia = [
        {
            id: gerarIdNpc(),
            nome: gerarNomeComSobrenome("feminino", sobrenome),
            papel: "mae",
            idade: randEntre(22, 36),
            afinidade: randEntre(70, 95),
            vivo: true
        },
        {
            id: gerarIdNpc(),
            nome: gerarNomeComSobrenome("masculino", sobrenome),
            papel: "pai",
            idade: randEntre(23, 39),
            afinidade: randEntre(65, 92),
            vivo: true
        }
    ];

    const qtdIrmaos = randEntre(0, 2);
    for (let i = 0; i < qtdIrmaos; i++) {
        const generoIrmao = randEntre(0, 1) === 0 ? "masculino" : "feminino";
        familia.push({
            id: gerarIdNpc(),
            nome: gerarNomeComSobrenome(generoIrmao, sobrenome),
            papel: "irmao",
            idade: randEntre(1, 8),
            afinidade: randEntre(55, 85),
            vivo: true
        });
    }

    return familia;
}

export const PAPEIS_RELACIONAMENTO = {
    mae: "Mãe",
    pai: "Pai",
    irmao: "Irmão/Irmã",
    amigo: "Amigo(a)",
    parceiro: "Namorado(a)",
    conjuge: "Cônjuge",
    filho: "Filho(a)"
};

export const ACOES_RELACIONAMENTO = [
    {
        id: "conversar",
        nome: "Conversar",
        custo: 0,
        custoEnergia: 10,
        afinidadeMin: 5,
        afinidadeMax: 10,
        felicidade: 4,
        estresse: -3,
        carisma: 1,
        social: 14,
        diversao: 4
    },
    {
        id: "tempoJunto",
        nome: "Passar Tempo",
        custo: 40,
        custoEnergia: 20,
        afinidadeMin: 9,
        afinidadeMax: 16,
        felicidade: 8,
        estresse: -6,
        carisma: 1,
        social: 20,
        diversao: 14
    },
    {
        id: "presente",
        nome: "Dar Presente",
        custo: 150,
        custoEnergia: 10,
        afinidadeMin: 14,
        afinidadeMax: 22,
        felicidade: 6,
        estresse: -2,
        carisma: 2,
        social: 12,
        diversao: 4
    },
    {
        id: "discutir",
        nome: "Discutir",
        custo: 0,
        custoEnergia: 15,
        afinidadeMin: -22,
        afinidadeMax: -12,
        felicidade: -6,
        estresse: 8,
        carisma: 0,
        social: -6,
        diversao: -6
    }
];
