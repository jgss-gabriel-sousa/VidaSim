import { game } from "../gameData.js";
import { hasFlag, modificarAtributo, rand, setFlag } from "../../funcs.js";

export const adultoEvents = {
    atalhoNoTrabalho: {
        title: "Atalho Duvidoso",
        message: "Um colega sugere manipular um relatório para acelerar uma bonificação de R$ 8.000.",
        rareness: 6,
        condition: () =>
            game.personagem.idade >= 22 &&
            Boolean(game.personagem.carreira) &&
            !hasFlag("evt_atalhoNoTrabalho"),
        choices: [
            {
                label: "Aceitar o esquema (Ambição)",
                logText: "Você aceitou o atalho e embolsou R$ 8.000, mas deixou rastros...",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("dinheiro", 8000);
                    modificarAtributo("etica", -20);
                    modificarAtributo("ambicao", 12);
                    setFlag("evt_atalhoNoTrabalho");
                    setFlag("aceitouAtalho");
                }
            },
            {
                label: "Recusar e denunciar a irregularidade (Ética)",
                logText: "Você recusou o esquema e preservou sua integridade profissional.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("etica", 15);
                    modificarAtributo("sabedoria", 6);
                    modificarAtributo("felicidade", 5);
                    setFlag("evt_atalhoNoTrabalho");
                }
            }
        ]
    },

    auditoriaInterna: {
        title: "Auditoria Interna!",
        message: "A empresa descobriu inconsistências no relatório antigo que você aprovou anos atrás.",
        rareness: 2,
        condition: () =>
            hasFlag("aceitouAtalho") &&
            Boolean(game.personagem.carreira) &&
            !hasFlag("evt_auditoriaInterna"),
        choices: [
            {
                label: "Assumir o erro e pagar multa (R$ 12.000)",
                logText: "Você assumiu a responsabilidade na auditoria e pagou R$ 12.000 de indenização.",
                logType: "negativo",
                effect: () => {
                    modificarAtributo("dinheiro", -12000);
                    modificarAtributo("estresse", 15);
                    modificarAtributo("etica", 6);
                    setFlag("evt_auditoriaInterna");
                }
            },
            {
                label: "Tentar se defender com carisma",
                logText: "Você tentou contornar a auditoria — sofreu forte desgaste emocional.",
                logType: "negativo",
                effect: () => {
                    const sucesso = game.personagem.carisma >= 70;
                    if (!sucesso) {
                        modificarAtributo("dinheiro", -18000);
                        game.personagem.carreira = null;
                    }
                    modificarAtributo("estresse", 20);
                    setFlag("evt_auditoriaInterna");
                }
            }
        ]
    },

    convitePatrocinio: {
        title: "Convite de Patrocínio",
        message: "Graças à sua fama online, uma marca ofereceu R$ 15.000 por uma campanha publicitária!",
        rareness: 3,
        condition: () =>
            (hasFlag("viralizou") || game.personagem.fama >= 30) &&
            game.personagem.idade >= 18 &&
            !hasFlag("evt_convitePatrocinio"),
        choices: [
            {
                label: "Aceitar a campanha (+R$ 15.000)",
                logText: "Você fechou um contrato de patrocínio e ganhou R$ 15.000!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("dinheiro", 15000);
                    modificarAtributo("fama", 15);
                    modificarAtributo("felicidade", 10);
                    setFlag("evt_convitePatrocinio");
                }
            },
            {
                label: "Recusar por não confiar na marca",
                logText: "Você recusou o patrocínio e ganhou respeito do público pela transparência.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("etica", 10);
                    modificarAtributo("fama", 5);
                    setFlag("evt_convitePatrocinio");
                }
            }
        ]
    },

    velhoAmigoRebelde: {
        title: "Reencontro Inesperado",
        message: "Um amigo das festas da adolescência aparece propondo investir R$ 5.000 num negócio arriscado.",
        rareness: 4,
        condition: () =>
            hasFlag("jovemRebelde") &&
            game.personagem.idade >= 23 &&
            game.personagem.dinheiro >= 5000 &&
            !hasFlag("evt_velhoAmigoRebelde"),
        choices: [
            {
                label: "Arriscar R$ 5.000 na ideia",
                logText: "Você apostou na ideia do velho amigo da adolescência!",
                logType: "neutro",
                effect: () => {
                    if (rand(0, 1) === 0) {
                        modificarAtributo("dinheiro", 12000);
                        modificarAtributo("felicidade", 12);
                    } else {
                        modificarAtributo("dinheiro", -5000);
                        modificarAtributo("estresse", 10);
                    }
                    setFlag("evt_velhoAmigoRebelde");
                }
            },
            {
                label: "Apenas colocar o papo em dia",
                logText: "Vocês relembraram os velhos tempos sem misturar amizade com dinheiro.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("felicidade", 8);
                    modificarAtributo("sabedoria", 5);
                    setFlag("evt_velhoAmigoRebelde");
                }
            }
        ]
    },

    burnoutProfissional: {
        title: "Sinais de Esgotamento",
        message: "Meses de rotina intensa e pressão deixaram você no limite da exaustão.",
        rareness: 3,
        condition: () =>
            game.personagem.idade >= 20 &&
            game.personagem.estresse >= 75 &&
            !game.modifiers.esgotado &&
            !hasFlag("evt_burnoutProfissional"),
        choices: [
            {
                label: "Tirar férias e desacelerar (-R$ 2.500)",
                logText: "Você priorizou sua saúde mental e tirou férias revitalizantes.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("dinheiro", -2500);
                    modificarAtributo("estresse", -35);
                    modificarAtributo("saude", 10);
                    modificarAtributo("felicidade", 12);
                    setFlag("evt_burnoutProfissional");
                }
            },
            {
                label: "Ignorar os sinais e continuar",
                logText: "Você insistiu no ritmo pesado e entrou em esgotamento.",
                logType: "negativo",
                effect: () => {
                    modificarAtributo("saude", -12);
                    modificarAtributo("resiliencia", 4);
                    setFlag("evt_burnoutProfissional");
                }
            }
        ],
        modifier: "esgotado"
    },

    propostaStartup: {
        title: "Convite para Projeto Inovador",
        message: "Seu histórico de talento científico chamou atenção de fundadores de uma startup.",
        rareness: 4,
        condition: () =>
            (hasFlag("talentoCientifico") || hasFlag("medalhistaOlimpico")) &&
            game.personagem.idade >= 22 &&
            !hasFlag("evt_propostaStartup"),
        choices: [
            {
                label: "Participar como consultor (+R$ 10.000)",
                logText: "Sua consultoria foi um sucesso e rendeu R$ 10.000 e prestígio!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("dinheiro", 10000);
                    modificarAtributo("inteligencia", 5);
                    modificarAtributo("fama", 10);
                    setFlag("evt_propostaStartup");
                }
            },
            {
                label: "Recusar para manter sua rotina",
                logText: "Você agradeceu o convite e manteve o foco nos seus planos atuais.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("estresse", -5);
                    setFlag("evt_propostaStartup");
                }
            }
        ]
    },

    showReencontroBanda: {
        title: "Reencontro da Banda",
        message: "Os amigos da antiga banda da escola querem fazer um show comemorativo na cidade!",
        rareness: 4,
        condition: () =>
            hasFlag("tocouNaBanda") &&
            game.personagem.idade >= 25 &&
            !hasFlag("evt_showReencontroBanda"),
        choices: [
            {
                label: "Subir ao palco novamente",
                logText: "O show de reencontro da banda foi emocionante e lotou a casa!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("felicidade", 18);
                    modificarAtributo("fama", 12);
                    modificarAtributo("dinheiro", 2500);
                    setFlag("evt_showReencontroBanda");
                }
            },
            {
                label: "Ir apenas assistir",
                logText: "Você assistiu aos antigos colegas com nostalgia e alegria.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("felicidade", 8);
                    setFlag("evt_showReencontroBanda");
                }
            }
        ]
    },

    imprevistoMedico: {
        title: "Despesa Médica Inesperada",
        message: "Você precisou passar por um procedimento médico de emergência.",
        rareness: 8,
        condition: () => game.personagem.idade >= 25 && game.personagem.idade <= 59 && !hasFlag("evt_imprevistoMedico"),
        choices: [
            {
                label: "Tratamento particular (-R$ 4.000)",
                logText: "O tratamento particular garantiu uma recuperação rápida.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("dinheiro", -4000);
                    modificarAtributo("saude", 5);
                    setFlag("evt_imprevistoMedico");
                }
            },
            {
                label: "Aguardar atendimento gratuito",
                logText: "Você economizou dinheiro, mas a demora desgastou sua saúde.",
                logType: "negativo",
                effect: () => {
                    modificarAtributo("saude", -12);
                    modificarAtributo("estresse", 10);
                    setFlag("evt_imprevistoMedico");
                }
            }
        ]
    },

    herancaDistante: {
        title: "Herança de Parente Distante",
        message: "Um tio-avô que você mal conhecia deixou R$ 25.000 em testamento para você.",
        rareness: 14,
        condition: () => game.personagem.idade >= 24 && !hasFlag("evt_herancaDistante"),
        onTrigger: () => {
            modificarAtributo("dinheiro", 25000);
            modificarAtributo("felicidade", 10);
            setFlag("evt_herancaDistante");
        },
        logText: "Você recebeu uma herança inesperada de R$ 25.000!",
        logType: "marco"
    },

    voluntariadoComunitario: {
        title: "Projeto Voluntário",
        message: "Uma ONG local está buscando voluntários para reformar uma biblioteca comunitária.",
        rareness: 6,
        condition: () => game.personagem.idade >= 20 && !hasFlag("evt_voluntariado"),
        choices: [
            {
                label: "Doar tempo e ajudar na reforma",
                logText: "Você ajudou a comunidade e se sentiu profundamente realizado.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("etica", 12);
                    modificarAtributo("felicidade", 12);
                    modificarAtributo("carisma", 5);
                    setFlag("evt_voluntariado");
                }
            },
            {
                label: "Fazer uma doação financeira (R$ 1.000)",
                logText: "Você apoiou a biblioteca comunitária com uma doação de R$ 1.000.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("dinheiro", -1000);
                    modificarAtributo("etica", 8);
                    modificarAtributo("felicidade", 6);
                    setFlag("evt_voluntariado");
                }
            }
        ]
    },

    maratonaCidade: {
        title: "Maratona da Cidade",
        message: "A maratona anual da cidade abriu inscrições e seus amigos te desafiaram.",
        rareness: 7,
        condition: () => game.personagem.idade >= 20 && game.personagem.idade <= 55 && !hasFlag("evt_maratona"),
        choices: [
            {
                label: "Treinar e correr a maratona",
                logText: "Você cruzou a linha de chegada da maratona!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("saude", 10);
                    modificarAtributo("vitalidade", 8);
                    modificarAtributo("resiliencia", 10);
                    modificarAtributo("felicidade", 12);
                    setFlag("evt_maratona");
                }
            },
            {
                label: "Acompanhar da arquibancada",
                logText: "Você prestigiou o evento sem se desgastar fisicamente.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("felicidade", 4);
                    setFlag("evt_maratona");
                }
            }
        ]
    },

    livroPublicado: {
        title: "Inspiração Literária",
        message: "Sua sabedoria acumulada te inspirou a escrever um livro sobre suas experiências.",
        rareness: 5,
        condition: () =>
            game.personagem.idade >= 35 &&
            game.personagem.sabedoria >= 65 &&
            !hasFlag("evt_livroPublicado"),
        choices: [
            {
                label: "Publicar o livro",
                logText: "Seu livro foi publicado e conquistou leitores fiéis!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("fama", 18);
                    modificarAtributo("dinheiro", 12000);
                    modificarAtributo("felicidade", 14);
                    setFlag("evt_livroPublicado");
                }
            },
            {
                label: "Guardar apenas para a família",
                logText: "Você escreveu suas memórias como um presente íntimo para sua família.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("felicidade", 10);
                    modificarAtributo("sabedoria", 5);
                    setFlag("evt_livroPublicado");
                }
            }
        ]
    }
};
