import { game } from "../gameData.js";
import { clamp, hasFlag, modificarAtributo, setFlag } from "../../funcs.js";
import { obterParceiroAtual } from "../../relationships.js";

export const relacionamentoEvents = {
    almocoEmFamilia: {
        title: "Almoço de Domingo",
        message: "Seus pais prepararam um grande almoço de família e esperam sua presença.",
        rareness: 6,
        condition: () =>
            game.personagem.idade >= 16 &&
            game.personagem.relacionamentos.some((r) => r.vivo && (r.papel === "mae" || r.papel === "pai")) &&
            !hasFlag("evt_almocoEmFamilia"),
        choices: [
            {
                label: "Participar e aproveitar o dia",
                logText: "O almoço em família fortaleceu seus laços e aqueceu seu coração.",
                logType: "positivo",
                effect: () => {
                    for (const npc of game.personagem.relacionamentos) {
                        if (npc.vivo && (npc.papel === "mae" || npc.papel === "pai" || npc.papel === "irmao")) {
                            npc.afinidade = clamp(npc.afinidade + 10, 0, 100);
                        }
                    }
                    modificarAtributo("felicidade", 10);
                    modificarAtributo("estresse", -8);
                    setFlag("evt_almocoEmFamilia");
                }
            },
            {
                label: "Desmarcar por compromissos",
                logText: "Você faltou ao almoço de família e seus pais ficaram chateados.",
                logType: "negativo",
                effect: () => {
                    for (const npc of game.personagem.relacionamentos) {
                        if (npc.vivo && (npc.papel === "mae" || npc.papel === "pai")) {
                            npc.afinidade = clamp(npc.afinidade - 10, 0, 100);
                        }
                    }
                    setFlag("evt_almocoEmFamilia");
                }
            }
        ]
    },

    pedidoEmprestimoAmigo: {
        title: "Amigo em Apuros",
        message: "Um amigo próximo está passando por dificuldades e pede R$ 1.500 emprestados.",
        rareness: 6,
        condition: () =>
            game.personagem.idade >= 20 &&
            game.personagem.dinheiro >= 1500 &&
            game.personagem.relacionamentos.some((r) => r.vivo && r.papel === "amigo") &&
            !hasFlag("evt_emprestimoAmigo"),
        choices: [
            {
                label: "Ajudar com R$ 1.500",
                logText: "Você ajudou seu amigo num momento difícil e fortaleceu a amizade.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("dinheiro", -1500);
                    modificarAtributo("etica", 8);
                    const amigo = game.personagem.relacionamentos.find((r) => r.vivo && r.papel === "amigo");
                    if (amigo) amigo.afinidade = clamp(amigo.afinidade + 18, 0, 100);
                    setFlag("evt_emprestimoAmigo");
                }
            },
            {
                label: "Explicar que não pode emprestar",
                logText: "Você recusou o empréstimo com sinceridade.",
                logType: "neutro",
                effect: () => {
                    const amigo = game.personagem.relacionamentos.find((r) => r.vivo && r.papel === "amigo");
                    if (amigo) amigo.afinidade = clamp(amigo.afinidade - 8, 0, 100);
                    setFlag("evt_emprestimoAmigo");
                }
            }
        ]
    },

    aniversarioNamoro: {
        title: "Data Especial a Dois",
        message: "Chegou o aniversário do seu relacionamento! Como deseja comemorar?",
        rareness: 5,
        condition: () => Boolean(obterParceiroAtual()) && !hasFlag("evt_aniversarioNamoro"),
        choices: [
            {
                label: "Jantar romântico especial (-R$ 400)",
                logText: "A noite romântica foi maravilhosa e aproximou ainda mais o casal!",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("dinheiro", -400);
                    modificarAtributo("felicidade", 14);
                    const p = obterParceiroAtual();
                    if (p) p.afinidade = clamp(p.afinidade + 15, 0, 100);
                    setFlag("evt_aniversarioNamoro");
                }
            },
            {
                label: "Carta escrita à mão e passeio no parque",
                logText: "O gesto sincero emocionou seu par sem pesar no bolso.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("felicidade", 10);
                    const p = obterParceiroAtual();
                    if (p) p.afinidade = clamp(p.afinidade + 10, 0, 100);
                    setFlag("evt_aniversarioNamoro");
                }
            }
        ]
    },

    criseNoRelacionamento: {
        title: "Desentendimento no Casal",
        message: "A rotina agitada gerou uma discussão séria com seu parceiro.",
        rareness: 6,
        condition: () => Boolean(obterParceiroAtual()) && game.personagem.estresse >= 45 && !hasFlag("evt_criseCasal"),
        choices: [
            {
                label: "Ouvir com calma e buscar acordo",
                logText: "O diálogo sincero superou a crise e amadureceu o relacionamento.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("sabedoria", 5);
                    modificarAtributo("estresse", -5);
                    const p = obterParceiroAtual();
                    if (p) p.afinidade = clamp(p.afinidade + 8, 0, 100);
                    setFlag("evt_criseCasal");
                }
            },
            {
                label: "Insistir que tem razão",
                logText: "O orgulho prolongou a briga e esfriou o relacionamento.",
                logType: "negativo",
                effect: () => {
                    modificarAtributo("estresse", 10);
                    const p = obterParceiroAtual();
                    if (p) p.afinidade = clamp(p.afinidade - 18, 0, 100);
                    setFlag("evt_criseCasal");
                }
            }
        ]
    },

    formaturaFilho: {
        title: "Orgulho de Família",
        message: "Seu filho(a) conquistou um destaque importante na escola e te agradeceu pelo apoio!",
        rareness: 4,
        condition: () =>
            game.personagem.relacionamentos.some((r) => r.vivo && r.papel === "filho" && r.idade >= 10) &&
            !hasFlag("evt_formaturaFilho"),
        onTrigger: () => {
            modificarAtributo("felicidade", 20);
            modificarAtributo("estresse", -10);
            const filho = game.personagem.relacionamentos.find((r) => r.vivo && r.papel === "filho");
            if (filho) filho.afinidade = clamp(filho.afinidade + 12, 0, 100);
            setFlag("evt_formaturaFilho");
        },
        logText: "Você sentiu um orgulho imenso das conquistas do seu filho(a)!",
        logType: "marco"
    },

    festaSurpresa: {
        title: "Festa Surpresa!",
        message: "Seus amigos e familiares organizaram uma festa surpresa inesquecível no seu aniversário!",
        rareness: 7,
        condition: () =>
            game.personagem.idade >= 18 &&
            game.personagem.carisma >= 55 &&
            game.personagem.relacionamentos.filter((r) => r.vivo).length >= 2 &&
            !hasFlag("evt_festaSurpresa"),
        onTrigger: () => {
            modificarAtributo("felicidade", 18);
            modificarAtributo("estresse", -12);
            setFlag("evt_festaSurpresa");
        },
        logText: "Seus entes queridos te surpreenderam com uma festa incrível!",
        logType: "positivo"
    }
};
