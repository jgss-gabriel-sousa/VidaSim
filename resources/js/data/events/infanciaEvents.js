import { game } from "../gameData.js";
import { hasFlag, modificarAtributo, setFlag } from "../../funcs.js";

export const infanciaEvents = {
    primeiraBicicleta: {
        title: "Primeira Bicicleta",
        message: "Seus pais compraram uma bicicleta nova, mas você ainda tem medo de cair.",
        rareness: 4,
        condition: () => game.personagem.idade >= 5 && game.personagem.idade <= 9 && !hasFlag("evt_primeiraBicicleta"),
        choices: [
            {
                label: "Tentar sem rodinhas",
                logText: "Você encarou o medo e aprendeu a andar de bicicleta sem rodinhas!",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("agilidade", 6);
                    modificarAtributo("resiliencia", 5);
                    modificarAtributo("felicidade", 8);
                    setFlag("evt_primeiraBicicleta");
                }
            },
            {
                label: "Ir devagar com rodinhas",
                logText: "Você preferiu praticar com segurança antes de arriscar.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("sabedoria", 4);
                    modificarAtributo("felicidade", 4);
                    setFlag("evt_primeiraBicicleta");
                }
            }
        ]
    },

    cachorroDeRua: {
        title: "Filhote Perdido",
        message: "Voltando da escola, você encontra um filhote assustado debaixo de um banco.",
        rareness: 5,
        condition: () => game.personagem.idade >= 6 && game.personagem.idade <= 11 && !hasFlag("evt_cachorroDeRua"),
        choices: [
            {
                label: "Ajudar e procurar os donos",
                logText: "Você ajudou o filhote a voltar para casa e ganhou a gratidão da vizinhança.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("etica", 8);
                    modificarAtributo("felicidade", 10);
                    modificarAtributo("carisma", 4);
                    setFlag("evt_cachorroDeRua");
                    setFlag("adotouEmpatiaInfancia");
                }
            },
            {
                label: "Ignorar e ir para casa",
                logText: "Você decidiu não se envolver e seguiu direto para casa.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("etica", -5);
                    setFlag("evt_cachorroDeRua");
                }
            }
        ]
    },

    feiraDeCiencias: {
        title: "Feira de Ciências",
        message: "A escola anunciou uma feira de ciências com prêmio para o melhor projeto.",
        rareness: 4,
        condition: () => game.personagem.idade >= 8 && game.personagem.idade <= 11 && !hasFlag("evt_feiraDeCiencias"),
        choices: [
            {
                label: "Construir um vulcão elaborado",
                logText: "Seu projeto de ciências impressionou os professores!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("inteligencia", 7);
                    modificarAtributo("ambicao", 6);
                    modificarAtributo("estresse", 5);
                    setFlag("evt_feiraDeCiencias");
                    setFlag("talentoCientifico");
                }
            },
            {
                label: "Fazer algo simples com os amigos",
                logText: "Você se divertiu preparando um projeto simples em grupo.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("carisma", 6);
                    modificarAtributo("felicidade", 6);
                    setFlag("evt_feiraDeCiencias");
                }
            }
        ]
    },

    gripeInfantil: {
        title: "Gripe Forte",
        message: "Você pegou uma gripe forte e precisou ficar vários dias de cama.",
        rareness: 7,
        condition: () => game.personagem.idade >= 2 && game.personagem.idade <= 11 && !hasFlag("evt_gripeInfantil"),
        onTrigger: () => {
            modificarAtributo("saude", -10);
            modificarAtributo("felicidade", -5);
            modificarAtributo("resiliencia", 3);
            setFlag("evt_gripeInfantil");
        },
        logText: "Você enfrentou uma gripe forte, mas se recuperou bem.",
        logType: "negativo"
    },

    campeonatoBairro: {
        title: "Campeonato do Bairro",
        message: "As crianças da rua organizaram um torneio esportivo no fim de semana.",
        rareness: 5,
        condition: () => game.personagem.idade >= 7 && game.personagem.idade <= 11 && !hasFlag("evt_campeonatoBairro"),
        choices: [
            {
                label: "Participar para vencer",
                logText: "Você deu tudo de si no torneio do bairro!",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("forca", 5);
                    modificarAtributo("agilidade", 6);
                    modificarAtributo("ambicao", 5);
                    setFlag("evt_campeonatoBairro");
                }
            },
            {
                label: "Ficar na torcida",
                logText: "Você preferiu assistir ao torneio conversando com o pessoal.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("carisma", 4);
                    modificarAtributo("felicidade", 4);
                    setFlag("evt_campeonatoBairro");
                }
            }
        ]
    },

    mesadaInicial: {
        title: "Primeira Mesada",
        message: "Seus pais decidiram te dar R$ 200 pelo bom comportamento no ano.",
        rareness: 5,
        condition: () => game.personagem.idade >= 8 && game.personagem.idade <= 11 && !hasFlag("evt_mesadaInicial"),
        choices: [
            {
                label: "Guardar no cofrinho",
                logText: "Você guardou sua primeira mesada no cofrinho.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("dinheiro", 200);
                    modificarAtributo("sabedoria", 5);
                    setFlag("evt_mesadaInicial");
                    setFlag("poupadorDesdeCedo");
                }
            },
            {
                label: "Gastar em doces e brinquedos",
                logText: "Você aproveitou sua mesada comprando brinquedos e doces.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("felicidade", 12);
                    setFlag("evt_mesadaInicial");
                }
            }
        ]
    },

    bullyingEscola: {
        title: "Conflito no Recreio",
        message: "Um colega mais velho começou a implicar com você no pátio da escola.",
        rareness: 6,
        condition: () => game.personagem.idade >= 7 && game.personagem.idade <= 11 && !hasFlag("evt_bullyingEscola"),
        choices: [
            {
                label: "Conversar com a coordenação",
                logText: "Você buscou ajuda na escola e o problema foi resolvido com diálogo.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("sabedoria", 6);
                    modificarAtributo("etica", 5);
                    setFlag("evt_bullyingEscola");
                }
            },
            {
                label: "Enfrentar o colega",
                logText: "Você enfrentou o colega no pátio e impôs respeito, mas levou advertência.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("forca", 4);
                    modificarAtributo("rebeldia", 8);
                    modificarAtributo("resiliencia", 5);
                    setFlag("evt_bullyingEscola");
                }
            }
        ]
    },

    descobertaLeitura: {
        title: "Livro Inesquecível",
        message: "Você descobriu uma coleção de livros de aventura na biblioteca.",
        rareness: 5,
        condition: () => game.personagem.idade >= 6 && game.personagem.idade <= 11 && !hasFlag("evt_descobertaLeitura"),
        onTrigger: () => {
            modificarAtributo("inteligencia", 6);
            modificarAtributo("sabedoria", 5);
            modificarAtributo("felicidade", 5);
            setFlag("evt_descobertaLeitura");
        },
        modifier: "inspirado",
        logText: "A leitura despertou sua imaginação e te deixou inspirado!",
        logType: "positivo"
    }
};
