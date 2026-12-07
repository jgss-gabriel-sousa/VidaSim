import { rand } from "./funcs.js";
import { game } from "./data/gameData.js";
import { pauseGame, playGame } from "./gameTime.js";
import { modifiersUI, updateUI } from "./ui.js";
import { eventsData } from "./data/eventsData.js";
import { modifiersData } from "./data/modifiersData.js";
import { showEventModal } from "./modal.js";

export function checkEvents() {
    newEvents();
    runEvents();
    updateModifiers();
}

const filaDeEventos = [];
let eventoEmExecucao = false;

function newEvents() {
    for (const key in eventsData) {
        const evt = eventsData[key];
        const rareness = typeof evt.rareness === "number" ? evt.rareness : 0;

        if (rand(0, rareness) === 0) {
            if (evt.modifier && game.modifiers[evt.modifier]) continue;
            if (evt.condition && !evt.condition()) continue;

            filaDeEventos.push({ key, evento: evt });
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
        return;
    }

    eventoEmExecucao = true;
    pauseGame();

    const { evento } = filaDeEventos.shift();
    const temEscolhas = Array.isArray(evento.choices) && evento.choices.length > 0;

    if (!temEscolhas) {
        evento.onTrigger?.();
    }

    const escolhaSelecionada = await showEventModal({
        title: evento.title,
        message: evento.message,
        imageUrl: evento.imageUrl ?? null,
        choices: temEscolhas ? evento.choices : null
    });

    if (temEscolhas && escolhaSelecionada?.effect) {
        escolhaSelecionada.effect();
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
        }
    }

    updateUI();
    modifiersUI();
}
