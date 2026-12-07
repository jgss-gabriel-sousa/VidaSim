import { game } from "../gameData.js";
import { hasFlag, modificarAtributo, setFlag } from "../../funcs.js";

export const adolescenciaEvents = {
    noiteProibida: {
        title: "Festa Sem Permissão",
        message: "Seus amigos te convidaram para uma festa até tarde, mas seus pais não autorizaram.",
        rareness: 4,
        condition: () => game.personagem.idade >= 14 && game.personagem.idade <= 17 && !hasFlag("evt_noiteProibida"),
        choices: [
            {
                label: "Ir escondido mesmo assim",
                logText: "Você fugiu para a festa! Foi inesquecível, mas abalou a confiança dos seus pais.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("rebeldia", 14);
                    modificarAtributo("carisma", 6);
                    modificarAtributo("felicidade", 10);
                    modificarAtributo("relacionamentoPais", -12);
                    setFlag("evt_noiteProibida");
                    setFlag("jovemRebelde");
                }
            },
            {
                label: "Respeitar a decisão e ficar em casa",
                logText: "Você respeitou seus pais e aproveitou a noite descansando.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("etica", 7);
                    modificarAtributo("relacionamentoPais", 8);
                    modificarAtributo("sabedoria", 4);
                    setFlag("evt_noiteProibida");
                }
            }
        ]
    },

    bandaDaEscola: {
        title: "Banda da Escola",
        message: "Colegas querem montar uma banda para o festival do colégio e te chamaram.",
        rareness: 5,
        condition: () => game.personagem.idade >= 13 && game.personagem.idade <= 17 && !hasFlag("evt_bandaDaEscola"),
        choices: [
            {
                label: "Entrar na banda",
                logText: "Você tocou no festival da escola e ganhou popularidade!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("carisma", 8);
                    modificarAtributo("fama", 10);
                    modificarAtributo("felicidade", 10);
                    setFlag("evt_bandaDaEscola");
                    setFlag("tocouNaBanda");
                }
            },
            {
                label: "Focar nos estudos",
                logText: "Você recusou a banda para manter foco total nas notas.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("inteligencia", 6);
                    modificarAtributo("desempenhoEscolar", 8);
                    setFlag("evt_bandaDaEscola");
                }
            }
        ]
    },

    olimpiadaMatematica: {
        title: "Olimpíada de Conhecimento",
        message: "Você foi convidado a representar sua escola em uma olimpíada regional.",
        rareness: 4,
        condition: () =>
            game.personagem.idade >= 12 &&
            game.personagem.idade <= 17 &&
            (game.personagem.inteligencia >= 55 || hasFlag("talentoCientifico")) &&
            !hasFlag("evt_olimpiadaMatematica"),
        choices: [
            {
                label: "Treinar intensamente e competir",
                logText: "Você conquistou medalha na olimpíada regional!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("inteligencia", 10);
                    modificarAtributo("ambicao", 8);
                    modificarAtributo("fama", 8);
                    modificarAtributo("estresse", 10);
                    setFlag("evt_olimpiadaMatematica");
                    setFlag("medalhistaOlimpico");
                }
            },
            {
                label: "Participar sem pressão",
                logText: "Você participou da olimpíada de forma leve e aprendeu bastante.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("inteligencia", 4);
                    modificarAtributo("felicidade", 4);
                    setFlag("evt_olimpiadaMatematica");
                }
            }
        ]
    },

    colaNaProva: {
        title: "Tentação na Prova Final",
        message: "Você não estudou o suficiente para uma prova difícil e percebe o gabarito do colega ao lado.",
        rareness: 5,
        condition: () => game.personagem.idade >= 13 && game.personagem.idade <= 17 && !hasFlag("evt_colaNaProva"),
        choices: [
            {
                label: "Fazer com honestidade",
                logText: "Você fez a prova honestamente e dormiu de consciência tranquila.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("etica", 10);
                    modificarAtributo("resiliencia", 5);
                    setFlag("evt_colaNaProva");
                }
            },
            {
                label: "Colar para garantir a nota",
                logText: "Você colou na prova e tirou nota boa, mas ficou com peso na consciência.",
                logType: "negativo",
                effect: () => {
                    modificarAtributo("etica", -12);
                    modificarAtributo("rebeldia", 8);
                    modificarAtributo("desempenhoEscolar", 8);
                    setFlag("evt_colaNaProva");
                }
            }
        ]
    },

    videoViral: {
        title: "Vídeo Viral",
        message: "Um vídeo engraçado que você gravou começou a receber milhares de visualizações!",
        rareness: 6,
        condition: () => game.personagem.idade >= 14 && game.personagem.idade <= 22 && !hasFlag("evt_videoViral"),
        choices: [
            {
                label: "Aproveitar o hype e criar mais conteúdo",
                logText: "Seu perfil cresceu rapidamente e você ganhou notoriedade online!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("fama", 25);
                    modificarAtributo("carisma", 6);
                    modificarAtributo("dinheiro", 800);
                    setFlag("evt_videoViral");
                    setFlag("viralizou");
                }
            },
            {
                label: "Deixar a poeira baixar",
                logText: "Você preferiu preservar sua privacidade e não perseguir a fama.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("sabedoria", 6);
                    modificarAtributo("estresse", -5);
                    setFlag("evt_videoViral");
                }
            }
        ]
    },

    primeiroBico: {
        title: "Primeiro Trabalho Temporário",
        message: "Um comerciante do bairro precisa de ajuda nas férias escolares por R$ 600.",
        rareness: 4,
        condition: () => game.personagem.idade >= 15 && game.personagem.idade <= 17 && !hasFlag("evt_primeiroBico"),
        choices: [
            {
                label: "Aceitar o trabalho nas férias",
                logText: "Você ganhou seu primeiro dinheiro trabalhando nas férias (+R$ 600).",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("dinheiro", 600);
                    modificarAtributo("ambicao", 6);
                    modificarAtributo("estresse", 6);
                    setFlag("evt_primeiroBico");
                }
            },
            {
                label: "Aproveitar as férias para descansar",
                logText: "Você curtiu as férias sem preocupações.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("felicidade", 10);
                    modificarAtributo("estresse", -8);
                    setFlag("evt_primeiroBico");
                }
            }
        ]
    },

    criseDeIdentidade: {
        title: "Dúvidas Sobre o Futuro",
        message: "A pressão para decidir o que fazer da vida começa a pesar na sua mente.",
        rareness: 5,
        condition: () => game.personagem.idade >= 16 && game.personagem.idade <= 18 && !hasFlag("evt_criseIdentidade"),
        choices: [
            {
                label: "Conversar com mentores e família",
                logText: "Ouvir conselhos trouxe mais clareza sobre seus próximos passos.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("sabedoria", 7);
                    modificarAtributo("estresse", -6);
                    setFlag("evt_criseIdentidade");
                }
            },
            {
                label: "Guardar tudo para si",
                logText: "Você guardou a ansiedade para si e sentiu o peso do estresse.",
                logType: "negativo",
                effect: () => {
                    modificarAtributo("estresse", 12);
                    modificarAtributo("resiliencia", 4);
                    setFlag("evt_criseIdentidade");
                }
            }
        ]
    },

    treinoEsportivo: {
        title: "Rotina Esportiva",
        message: "Um treinador convidou você para treinar regularmente na equipe juvenil.",
        rareness: 5,
        condition: () => game.personagem.idade >= 13 && game.personagem.idade <= 17 && !hasFlag("evt_treinoEsportivo"),
        choices: [
            {
                label: "Aceitar o desafio",
                logText: "Você entrou na rotina de treinos e ficou em ótima forma!",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("forca", 8);
                    modificarAtributo("vitalidade", 8);
                    modificarAtributo("saude", 8);
                    setFlag("evt_treinoEsportivo");
                }
            },
            {
                label: "Recusar por falta de tempo",
                logText: "Você optou por dedicar seu tempo a outros interesses.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("sabedoria", 3);
                    setFlag("evt_treinoEsportivo");
                }
            }
        ],
        modifier: "emForma"
    }
};
