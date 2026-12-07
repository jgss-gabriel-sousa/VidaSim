import { rand } from "./funcs.js";
import { game } from "./data/gameData.js";
import { pauseGame, playGame } from "./gameTime.js";
import { adicionarLog, modifiersUI, updateUI } from "./ui.js";
import { eventsData } from "./data/eventsData.js";
import { modifiersData } from "./data/modifiersData.js";
import { showEventModal } from "./modal.js";
import { tocarSom } from "./audio.js";

const filaDeEventos = [];
let eventoEmExecucao = false;
let aoFinalizarFilaCallback = null;

export function limparFilaDeEventos() {
    filaDeEventos.length = 0;
    eventoEmExecucao = false;
    aoFinalizarFilaCallback = null;
}

export function checkEvents(onFinish = null) {
    aoFinalizarFilaCallback = onFinish;
    runEvents();
    updateModifiers();
    newEvents();
}

const MAX_EVENTOS_POR_ANO = 2;

function embaralhar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = rand(0, i);
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

function newEvents() {
    const chaves = embaralhar(Object.keys(eventsData));
    let adicionados = 0;

    for (const key of chaves) {
        if (adicionados >= MAX_EVENTOS_POR_ANO) break;

        const evt = eventsData[key];
        const rareness = typeof evt.rareness === "number" ? evt.rareness : 0;

        if (evt.modifier && game.modifiers[evt.modifier]) continue;
        if (evt.condition && !evt.condition()) continue;

        if (rand(0, rareness) === 0) {
            filaDeEventos.push({ key, evento: evt });
            adicionados++;
        }
    }

    if (!eventoEmExecucao) {
        exibirProximoEvento();
    }
}

async function exibirProximoEvento() {
    if (filaDeEventos.length === 0) {
        eventoEmExecucao = false;
        playGame();
        updateUI();
        const cb = aoFinalizarFilaCallback;
        aoFinalizarFilaCallback = null;
        cb?.();
        return;
    }

    eventoEmExecucao = true;
    pauseGame();

    const { evento } = filaDeEventos.shift();
    const temEscolhas = Array.isArray(evento.choices) && evento.choices.length > 0;

    if (!temEscolhas) {
        evento.onTrigger?.();
        adicionarLog(evento.logText ?? `${evento.title}: ${evento.message}`, evento.logType ?? "neutro");
    }

    const escolhaSelecionada = await showEventModal({
        title: evento.title,
        message: evento.message,
        imageUrl: evento.imageUrl ?? null,
        icon: evento.icon ?? null,
        logType: evento.logType ?? "neutro",
        choices: temEscolhas ? evento.choices : null
    });

    if (temEscolhas && escolhaSelecionada) {
        escolhaSelecionada.effect?.();
        const tipoLog = escolhaSelecionada.logType ?? "marco";
        adicionarLog(
            escolhaSelecionada.logText ?? `${evento.title}: ${escolhaSelecionada.label}`,
            tipoLog
        );
        tocarSom(tipoLog === "negativo" ? "negativo" : "positivo");
    } else if (!temEscolhas) {
        tocarSom(evento.logType === "negativo" ? "negativo" : "positivo");
    }

    if (evento.modifier && modifiersData[evento.modifier]) {
        game.modifiers[evento.modifier] = modifiersData[evento.modifier].duration;
    }

    updateUI();
    modifiersUI();
    exibirProximoEvento();
}

function runEvents() {
    for (const key in game.activeEvents) {
        const evt = game.activeEvents[key];
        evt.update?.();
    }
}

function updateModifiers() {
    for (const key in game.modifiers) {
        const mod = modifiersData[key];
        if (!mod) {
            delete game.modifiers[key];
            continue;
        }

        game.modifiers[key]--;
        mod.effect?.();

        if (game.modifiers[key] <= 0) {
            delete game.modifiers[key];
            adicionarLog(`O efeito "${mod.name ?? key}" chegou ao fim.`, "neutro");
        }
    }

    updateUI();
    modifiersUI();
}
