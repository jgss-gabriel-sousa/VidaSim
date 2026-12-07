import { criarNovoPersonagem, personagem } from "../personagem.js";

export const game = {
    personagem: personagem,
    totalDias: 0,
    modifiers: {},
    activeEvents: {},
    encerrado: false,
    causaMorte: null
};

export function resetGame(opcoesPersonagem = {}) {
    game.personagem = criarNovoPersonagem(opcoesPersonagem);
    game.totalDias = 0;
    game.modifiers = {};
    game.activeEvents = {};
    game.encerrado = false;
    game.causaMorte = null;
    return game;
}
