import { game } from "./data/gameData.js";

export function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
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
    game.personagem.flags?.[flagName] && delete game.personagem.flags[flagName];
}