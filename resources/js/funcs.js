import { game } from "./data/gameData.js";

const ATRIBUTOS_PERCENTUAIS = new Set([
    "forca",
    "vitalidade",
    "agilidade",
    "carisma",
    "resiliencia",
    "sabedoria",
    "inteligencia",
    "saude",
    "estresse",
    "aparencia",
    "energia",
    "diversao",
    "social",
    "confortoAtual",
    "confortoEsperado",
    "felicidade",
    "desempenhoEscolar",
    "relacionamentoPais",
    "ambicao",
    "etica",
    "rebeldia",
    "fama"
]);

export function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function clamp(value, min = 0, max = 100) {
    return Math.max(min, Math.min(max, value));
}

export function modificarAtributo(nome, delta) {
    const atual = game.personagem[nome];
    if (typeof atual !== "number") return;

    const novoValor = atual + delta;
    game.personagem[nome] = ATRIBUTOS_PERCENTUAIS.has(nome)
        ? clamp(novoValor, 0, 100)
        : novoValor;
}

export function definirAtributo(nome, valor) {
    if (typeof valor !== "number") {
        game.personagem[nome] = valor;
        return;
    }

    game.personagem[nome] = ATRIBUTOS_PERCENTUAIS.has(nome)
        ? clamp(valor, 0, 100)
        : valor;
}

export function setFlag(flagName, value = true) {
    if (!game.personagem.flags) {
        game.personagem.flags = {};
    }
    game.personagem.flags[flagName] = value;
}

export function hasFlag(flagName) {
    return game.personagem.flags?.[flagName] === true;
}

export function removeFlag(flagName) {
    if (game.personagem.flags && flagName in game.personagem.flags) {
        delete game.personagem.flags[flagName];
    }
}
