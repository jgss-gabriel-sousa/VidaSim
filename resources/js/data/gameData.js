import { criarNovoPersonagem, personagem } from "../personagem.js";

export const SAVE_VERSION = 2;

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

export function serializarEstado() {
    return JSON.parse(
        JSON.stringify({
            version: SAVE_VERSION,
            savedAt: new Date().toISOString(),
            state: {
                personagem: game.personagem,
                totalDias: game.totalDias,
                modifiers: game.modifiers,
                activeEvents: game.activeEvents,
                encerrado: game.encerrado,
                causaMorte: game.causaMorte
            }
        })
    );
}

export function restaurarEstado(snapshot) {
    if (snapshot?.version !== SAVE_VERSION) {
        return false;
    }
    const state = snapshot?.state;
    if (!state || !state.personagem || typeof state.personagem.nome !== "string") {
        return false;
    }

    const base = criarNovoPersonagem({ nome: state.personagem.nome });
    game.personagem = {
        ...base,
        ...state.personagem,
        investimentos: {
            rendaFixa: 0,
            acoes: 0,
            ...(state.personagem.investimentos ?? {})
        },
        flags: { ...(state.personagem.flags ?? {}) },
        historicoEventos: Array.isArray(state.personagem.historicoEventos)
            ? [...state.personagem.historicoEventos]
            : [],
        cursosConcluidos: Array.isArray(state.personagem.cursosConcluidos)
            ? [...state.personagem.cursosConcluidos]
            : [],
        bens: Array.isArray(state.personagem.bens) ? [...state.personagem.bens] : [],
        relacionamentos: Array.isArray(state.personagem.relacionamentos)
            ? state.personagem.relacionamentos.map((r) => ({ ...r }))
            : base.relacionamentos
    };

    game.totalDias = Number(state.totalDias) || 0;
    game.modifiers = { ...(state.modifiers ?? {}) };
    game.activeEvents = {};
    game.encerrado = Boolean(state.encerrado);
    game.causaMorte = state.causaMorte ?? null;
    return true;
}
