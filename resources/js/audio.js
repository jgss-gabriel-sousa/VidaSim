let audioCtx = null;
let somAtivo = true;

function getContext() {
    if (typeof window === "undefined") return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!audioCtx) {
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
}

export function setSomAtivo(ativo) {
    somAtivo = Boolean(ativo);
}

export function isSomAtivo() {
    return somAtivo;
}

function tocarTom(freq, duracao, tipo = "sine", volume = 0.06, atraso = 0) {
    const ctx = getContext();
    if (!ctx || !somAtivo) return;

    const inicio = ctx.currentTime + atraso;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, inicio);

    gain.gain.setValueAtTime(0.0001, inicio);
    gain.gain.exponentialRampToValueAtTime(volume, inicio + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(inicio);
    osc.stop(inicio + duracao + 0.02);
}

export function tocarSom(evento) {
    if (!somAtivo) return;

    if (evento === "ano") {
        tocarTom(520, 0.08, "triangle", 0.05, 0);
        tocarTom(660, 0.1, "triangle", 0.05, 0.06);
    } else if (evento === "positivo" || evento === "marco") {
        tocarTom(523.25, 0.09, "sine", 0.06, 0);
        tocarTom(659.25, 0.09, "sine", 0.06, 0.07);
        tocarTom(783.99, 0.14, "sine", 0.06, 0.14);
    } else if (evento === "negativo") {
        tocarTom(330, 0.12, "sawtooth", 0.04, 0);
        tocarTom(246.94, 0.18, "sawtooth", 0.04, 0.1);
    } else if (evento === "clique") {
        tocarTom(440, 0.045, "sine", 0.03, 0);
    }
}
