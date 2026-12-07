import { ACHIEVEMENTS_DATA } from "./data/achievementsData.js";
import { game } from "./data/gameData.js";
import { carregarEstatisticasGlobais, salvarEstatisticasGlobais } from "./storage.js";

export async function verificarConquistas() {
    const p = game.personagem;
    const stats = await carregarEstatisticasGlobais();
    const novas = [];

    for (const ach of ACHIEVEMENTS_DATA) {
        if (stats.conquistasDesbloqueadas[ach.id]) continue;
        if (ach.condicao(p)) {
            stats.conquistasDesbloqueadas[ach.id] = new Date().toISOString();
            novas.push(ach);
        }
    }

    if (novas.length > 0) {
        await salvarEstatisticasGlobais(stats);
    }

    return novas;
}

export async function registrarFimDeVidaEstatisticas() {
    const p = game.personagem;
    const stats = await carregarEstatisticasGlobais();
    const patrimonio =
        (p.dinheiro ?? 0) +
        (p.investimentos?.rendaFixa ?? 0) +
        (p.investimentos?.acoes ?? 0);

    stats.vidasJogadas += 1;
    stats.totalAnosVividos += p.idade;
    if (p.idade > stats.maiorIdade) stats.maiorIdade = p.idade;
    if (patrimonio > stats.maiorPatrimonio) stats.maiorPatrimonio = patrimonio;

    await salvarEstatisticasGlobais(stats);
    return stats;
}

export async function obterResumoConquistas() {
    const stats = await carregarEstatisticasGlobais();
    const lista = ACHIEVEMENTS_DATA.map((ach) => ({
        ...ach,
        desbloqueada: Boolean(stats.conquistasDesbloqueadas[ach.id]),
        desbloqueadaEm: stats.conquistasDesbloqueadas[ach.id] ?? null
    }));

    return { stats, lista };
}
