import { restaurarEstado, serializarEstado } from "./data/gameData.js";

export const SAVE_SLOTS = [
    { id: "autosave", label: "Salvamento Automático" },
    { id: "slot1", label: "Slot 1" },
    { id: "slot2", label: "Slot 2" },
    { id: "slot3", label: "Slot 3" }
];

const STORAGE_PREFIX = "vidasim_";
const PREFS_KEY = "preferencias";
const GLOBAL_STATS_KEY = "estatisticas_globais";
const memoryFallback = new Map();

function temNeutralinoStorage() {
    return typeof Neutralino !== "undefined" && Boolean(Neutralino?.storage?.getData);
}

function temLocalStorage() {
    try {
        return typeof localStorage !== "undefined" && localStorage !== null;
    } catch {
        return false;
    }
}

async function lerChave(chave) {
    const fullKey = `${STORAGE_PREFIX}${chave}`;

    if (temNeutralinoStorage()) {
        try {
            const raw = await Neutralino.storage.getData(fullKey);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    if (temLocalStorage()) {
        try {
            const raw = localStorage.getItem(fullKey);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    return memoryFallback.has(fullKey) ? JSON.parse(memoryFallback.get(fullKey)) : null;
}

async function gravarChave(chave, valor) {
    const fullKey = `${STORAGE_PREFIX}${chave}`;
    const serialized = JSON.stringify(valor);

    if (temNeutralinoStorage()) {
        try {
            await Neutralino.storage.setData(fullKey, serialized);
            return true;
        } catch {
            // Fallback abaixo caso storage nativo falhe
        }
    }

    if (temLocalStorage()) {
        try {
            localStorage.setItem(fullKey, serialized);
            return true;
        } catch {
            return false;
        }
    }

    memoryFallback.set(fullKey, serialized);
    return true;
}

async function apagarChave(chave) {
    const fullKey = `${STORAGE_PREFIX}${chave}`;

    if (temNeutralinoStorage()) {
        try {
            await Neutralino.storage.setData(fullKey, null);
            return true;
        } catch {
            // Fallback abaixo
        }
    }

    if (temLocalStorage()) {
        try {
            localStorage.removeItem(fullKey);
            return true;
        } catch {
            return false;
        }
    }

    memoryFallback.delete(fullKey);
    return true;
}

export async function salvarNoSlot(slotId) {
    const snapshot = serializarEstado();
    const ok = await gravarChave(`save_${slotId}`, snapshot);
    return { ok, snapshot };
}

export async function carregarDoSlot(slotId) {
    const snapshot = await lerChave(`save_${slotId}`);
    if (!snapshot) return { ok: false, motivo: "Slot vazio." };

    const restaurado = restaurarEstado(snapshot);
    if (!restaurado) return { ok: false, motivo: "Arquivo de save corrompido." };

    return { ok: true, snapshot };
}

export async function removerSlot(slotId) {
    return apagarChave(`save_${slotId}`);
}

export async function listarSlots() {
    const lista = [];

    for (const slot of SAVE_SLOTS) {
        const snapshot = await lerChave(`save_${slot.id}`);
        const p = snapshot?.state?.personagem;
        const patrimonio = p
            ? (p.dinheiro ?? 0) + (p.investimentos?.rendaFixa ?? 0) + (p.investimentos?.acoes ?? 0)
            : 0;

        lista.push({
            id: slot.id,
            label: slot.label,
            ocupado: Boolean(p),
            savedAt: snapshot?.savedAt ?? null,
            resumo: p
                ? {
                    nome: p.nome,
                    idade: p.idade,
                    patrimonio,
                    encerrado: Boolean(snapshot?.state?.encerrado)
                }
                : null
        });
    }

    return lista;
}

export async function obterUltimoSaveId() {
    const slots = await listarSlots();
    const ocupados = slots
        .filter((s) => s.ocupado && s.savedAt)
        .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());

    return ocupados[0]?.id ?? null;
}

export async function salvarPreferencias(prefs) {
    const atual = await carregarPreferencias();
    return gravarChave(PREFS_KEY, { ...atual, ...prefs });
}

export async function carregarPreferencias() {
    const salvo = await lerChave(PREFS_KEY);
    return {
        tema: "claro",
        somAtivo: true,
        ...(salvo ?? {})
    };
}

export async function carregarEstatisticasGlobais() {
    const salvo = await lerChave(GLOBAL_STATS_KEY);
    return {
        vidasJogadas: 0,
        maiorIdade: 0,
        maiorPatrimonio: 0,
        totalAnosVividos: 0,
        conquistasDesbloqueadas: {},
        ...(salvo ?? {}),
        conquistasDesbloqueadas: { ...(salvo?.conquistasDesbloqueadas ?? {}) }
    };
}

export async function salvarEstatisticasGlobais(stats) {
    return gravarChave(GLOBAL_STATS_KEY, stats);
}
