import { rand } from "./funcs.js";
import { game } from "./data/gameData.js";
import { pauseGame, playGame } from "./gameTime.js";
import { modifiersUI, updateUI } from "./ui.js";
import { eventsData } from "./data/eventsData.js";
import { modifiersData } from "./data/modifiersData.js";

export function checkEvents() {
    newEvents();
    runEvents();
    updateModifiers();
}

let filaDeEventos = [];
let eventoEmExecucao = false;

function newEvents() {
    for (const e in eventsData) {
        const evt = eventsData[e];
        
        console.log("Verificando evento:", e, evt);
        console.log("Condição:", !evt.condition || evt.condition());
        console.log("Modifier bloqueando?", evt.modifier && game.modifiers[evt.modifier]);

        if (rand(0, evt.rareness) === 0) {
            if (evt.modifier && game.modifiers[evt.modifier]) continue;
            if (evt.condition && !evt.condition()) continue;

            filaDeEventos.push({ key: e, evento: evt });
        }
    }

    if (!eventoEmExecucao) {
        exibirProximoEvento();
    }
}

function exibirProximoEvento() {
    if (filaDeEventos.length === 0) {
        eventoEmExecucao = false;
        playGame();
        updateUI();
        return;
    }

    eventoEmExecucao = true;

    const { key, evento } = filaDeEventos.shift();

    evento.onTrigger?.();
    pauseGame();

    Swal.fire({
        title: evento.title,
        html: evento.message,
        imageUrl: `./img/events/${key}.webp`,
        imageHeight: 250,
        allowOutsideClick: false
    }).then(() => {
        if (evento.modifier) {
            game.modifiers[evento.modifier] = modifiersData[evento.modifier].duration;
        }

        updateUI();
        exibirProximoEvento();
    });
}


function runEvents() {
    for (const e in game.activeEvents) {
        const evt = game.activeEvents[e];
        evt.update?.();
    }
}

function updateModifiers() {
    for (const m in game.modifiers) {
        game.modifiers[m]--;
        modifiersData[m].effect();

        if (game.modifiers[m] <= 0) {
            delete game.modifiers[m];
        }
    }

    modifiersUI();
}
