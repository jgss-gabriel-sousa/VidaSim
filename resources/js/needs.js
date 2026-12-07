import { game } from "./data/gameData.js";
import { BENS_DISPONIVEIS } from "./data/assetsData.js";
import { modifiersData } from "./data/modifiersData.js";
import { clamp, definirAtributo, modificarAtributo, rand } from "./funcs.js";

export const PADROES_DE_VIDA = {
    economico: {
        id: "economico",
        nome: "Econômico",
        custoAnualBase: 4800,
        confortoBase: 25,
        descricao: "Gastos mínimos essenciais. Baixo custo, mas conforto reduzido."
    },
    simples: {
        id: "simples",
        nome: "Simples",
        custoAnualBase: 7200,
        confortoBase: 45,
        descricao: "Padrão equilibrado para o dia a dia."
    },
    confortavel: {
        id: "confortavel",
        nome: "Confortável",
        custoAnualBase: 14400,
        confortoBase: 70,
        descricao: "Boa alimentação, lazer e comodidades no cotidiano."
    },
    luxuoso: {
        id: "luxuoso",
        nome: "Luxuoso",
        custoAnualBase: 32000,
        confortoBase: 92,
        descricao: "Alto padrão de vida e máximo conforto."
    }
};

const BONUS_CONFORTO_BENS = {
    bicicleta: 2,
    carro_popular: 6,
    carro_luxo: 12,
    apartamento: 14,
    casa_alto_padrao: 24
};

export function temEnergia(custo) {
    return (game.personagem.energia ?? 0) >= custo;
}

export function consumirEnergia(custo) {
    if (custo <= 0) return true;
    if (!temEnergia(custo)) return false;
    modificarAtributo("energia", -custo);
    return true;
}

export function recarregarEnergiaAnual() {
    const p = game.personagem;
    let recuperacao = 72 + Math.round(p.saude * 0.2 + p.vitalidade * 0.1);

    if (p.idade >= 75) recuperacao -= 16;
    else if (p.idade >= 60) recuperacao -= 8;

    if (game.modifiers.esgotado) recuperacao -= 20;

    definirAtributo("energia", clamp(recuperacao, 35, 100));
    return game.personagem.energia;
}

export function calcularConfortoAtual() {
    const p = game.personagem;
    if (p.idade < 18) {
        return 55;
    }

    const padrao = PADROES_DE_VIDA[p.padraoVida] ?? PADROES_DE_VIDA.simples;
    let conforto = padrao.confortoBase;

    for (const bemId of p.bens ?? []) {
        if (BONUS_CONFORTO_BENS[bemId]) {
            conforto += BONUS_CONFORTO_BENS[bemId];
        } else {
            const bem = BENS_DISPONIVEIS.find((b) => b.id === bemId);
            if (bem?.eliminaAluguel) conforto += 12;
        }
    }

    return clamp(conforto, 0, 100);
}

export function atualizarConfortoAtual() {
    const novo = calcularConfortoAtual();
    definirAtributo("confortoAtual", novo);
    return novo;
}

export function alterarPadraoVida(novoPadraoId) {
    const p = game.personagem;
    const padrao = PADROES_DE_VIDA[novoPadraoId];
    if (!padrao) return { ok: false, motivo: "Padrão de vida inválido." };
    if (p.idade < 18) return { ok: false, motivo: "Disponível a partir dos 18 anos." };
    if (p.padraoVida === novoPadraoId) return { ok: false, motivo: "Este já é seu padrão de vida atual." };

    p.padraoVida = novoPadraoId;
    const novoConforto = atualizarConfortoAtual();

    return {
        ok: true,
        log: {
            texto: `Você alterou seu padrão de vida para ${padrao.nome} (Conforto atual: ${novoConforto}%).`,
            tipo: "neutro"
        }
    };
}

export function sincronizarModificadoresNecessidades() {
    const p = game.personagem;
    const logs = [];

    if (p.diversao >= 60 && game.modifiers.monotonia) {
        delete game.modifiers.monotonia;
        logs.push({ texto: "Você superou a Monotonia e voltou a aproveitar a vida!", tipo: "positivo" });
    }

    if (p.social >= 60 && game.modifiers.solidao) {
        delete game.modifiers.solidao;
        logs.push({ texto: "Você superou a Solidão ao se reconectar com as pessoas!", tipo: "positivo" });
    }

    return logs;
}

export function processarNecessidadesAnual() {
    const p = game.personagem;
    const logs = [];

    // 1. Conforto atual e adaptação assimétrica do padrão esperado
    const confortoAtual = atualizarConfortoAtual();

    if (p.idade >= 18) {
        const diff = confortoAtual - p.confortoEsperado;

        if (diff > 0) {
            // Sobe rápido ao acostumar-se com padrão mais alto
            const subida = Math.min(diff, Math.max(10, Math.ceil(diff * 0.6)));
            modificarAtributo("confortoEsperado", subida);
            if (diff >= 8) {
                modificarAtributo("felicidade", 4);
            }
        } else if (diff < 0) {
            // Reduz devagar (inércia de padrão de vida) e gera insatisfação enquanto abaixo
            const deficit = Math.abs(diff);
            const quedaFelicidade = Math.max(3, Math.round(deficit * 0.25));
            const aumentoEstresse = Math.max(2, Math.round(deficit * 0.15));
            modificarAtributo("felicidade", -quedaFelicidade);
            modificarAtributo("estresse", aumentoEstresse);

            const reducaoEsperado = Math.min(deficit, 4);
            modificarAtributo("confortoEsperado", -reducaoEsperado);

            logs.push({
                texto: `Seu padrão de conforto atual (${confortoAtual}%) está abaixo do que você está acostumado (${p.confortoEsperado}%), gerando insatisfação.`,
                tipo: "negativo"
            });
        }
    }

    // 2. Decaimento natural de Diversão e Social
    const desgasteDiversao = rand(9, 14) + (p.carreira ? 4 : 0) + (p.educacaoAtual ? 3 : 0);
    const temVinculosFortes = (p.relacionamentos ?? []).some((r) => r.vivo && r.afinidade >= 70);
    const desgasteSocial = rand(8, 13) - (temVinculosFortes ? 3 : 0);

    modificarAtributo("diversao", -desgasteDiversao);
    modificarAtributo("social", -Math.max(4, desgasteSocial));

    // 3. Disparo/alívio dos modificadores Monotonia e Solidão
    if (p.diversao <= 25) {
        const jaTinha = Boolean(game.modifiers.monotonia);
        game.modifiers.monotonia = modifiersData.monotonia.duration;
        if (!jaTinha) {
            logs.push({
                texto: "Sua diversão ficou muito baixa e você desenvolveu Monotonia.",
                tipo: "negativo"
            });
        }
    }

    if (p.social <= 25) {
        const jaTinha = Boolean(game.modifiers.solidao);
        game.modifiers.solidao = modifiersData.solidao.duration;
        if (!jaTinha) {
            logs.push({
                texto: "A falta de convívio fez você sentir Solidão.",
                tipo: "negativo"
            });
        }
    }

    logs.push(...sincronizarModificadoresNecessidades());
    return logs;
}
