import { game } from "../gameData.js";
import { hasFlag, modificarAtributo, setFlag } from "../../funcs.js";

export const idosoEvents = {
    viagemDosSonhos: {
        title: "A Viagem dos Sonhos",
        message: "Agora com mais tempo livre, surge a chance de fazer aquela grande viagem que sempre adiou.",
        rareness: 4,
        condition: () => game.personagem.idade >= 62 && !hasFlag("evt_viagemDosSonhos"),
        choices: [
            {
                label: "Realizar a viagem (-R$ 8.000)",
                logText: "Você realizou a viagem dos seus sonhos e criou memórias inesquecíveis!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("dinheiro", -8000);
                    modificarAtributo("felicidade", 20);
                    modificarAtributo("estresse", -15);
                    setFlag("evt_viagemDosSonhos");
                }
            },
            {
                label: "Preferir o conforto de casa",
                logText: "Você preferiu aproveitar a tranquilidade do lar.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("saude", 4);
                    modificarAtributo("felicidade", 5);
                    setFlag("evt_viagemDosSonhos");
                }
            }
        ]
    },

    clubeDaTerceiraIdade: {
        title: "Clube de Convivência",
        message: "Um centro cultural próximo abriu um clube de jogos, dança e caminhadas para idosos.",
        rareness: 4,
        condition: () => game.personagem.idade >= 60 && !hasFlag("evt_clubeIdosos"),
        choices: [
            {
                label: "Participar toda semana",
                logText: "Você entrou no clube de convivência e ganhou novo ânimo!",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("saude", 8);
                    modificarAtributo("felicidade", 14);
                    modificarAtributo("carisma", 5);
                    setFlag("evt_clubeIdosos");
                }
            },
            {
                label: "Recusar educadamente",
                logText: "Você preferiu manter sua rotina independente.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("sabedoria", 3);
                    setFlag("evt_clubeIdosos");
                }
            }
        ]
    },

    mentoriaJovens: {
        title: "Convite para Mentoria",
        message: "Uma escola técnica convidou você para dar uma palestra contando sua trajetória de vida.",
        rareness: 5,
        condition: () => game.personagem.idade >= 65 && !hasFlag("evt_mentoriaJovens"),
        choices: [
            {
                label: "Compartilhar sua história",
                logText: "Sua palestra inspirou dezenas de jovens e você foi aplaudido de pé!",
                logType: "marco",
                effect: () => {
                    modificarAtributo("felicidade", 15);
                    modificarAtributo("fama", 8);
                    modificarAtributo("sabedoria", 5);
                    setFlag("evt_mentoriaJovens");
                }
            },
            {
                label: "Agradecer, mas declinar",
                logText: "Você agradeceu o convite com humildade.",
                logType: "neutro",
                effect: () => {
                    setFlag("evt_mentoriaJovens");
                }
            }
        ]
    },

    jardimEmCasa: {
        title: "Novo Hobby: Jardinagem",
        message: "Você começou a cuidar de plantas e flores em casa e descobriu uma paz inesperada.",
        rareness: 5,
        condition: () => game.personagem.idade >= 60 && !hasFlag("evt_jardimEmCasa"),
        onTrigger: () => {
            modificarAtributo("estresse", -15);
            modificarAtributo("felicidade", 10);
            modificarAtributo("saude", 5);
            setFlag("evt_jardimEmCasa");
        },
        logText: "Cuidar do jardim trouxe paz e renovou sua energia diária.",
        logType: "positivo"
    },

    revisaoSaudeIdoso: {
        title: "Cuidados na Melhor Idade",
        message: "Seu médico recomendou fisioterapia preventiva para preservar sua mobilidade.",
        rareness: 5,
        condition: () => game.personagem.idade >= 68 && !hasFlag("evt_fisioterapia"),
        choices: [
            {
                label: "Investir em fisioterapia (-R$ 3.000)",
                logText: "A fisioterapia fortaleceu seu corpo e protegeu sua saúde.",
                logType: "positivo",
                effect: () => {
                    modificarAtributo("dinheiro", -3000);
                    modificarAtributo("saude", 14);
                    modificarAtributo("vitalidade", 8);
                    setFlag("evt_fisioterapia");
                }
            },
            {
                label: "Fazer caminhadas leves por conta própria",
                logText: "Você adotou caminhadas leves diárias para manter o ritmo.",
                logType: "neutro",
                effect: () => {
                    modificarAtributo("saude", 5);
                    setFlag("evt_fisioterapia");
                }
            }
        ]
    },

    homenagemComunidade: {
        title: "Homenagem Local",
        message: "Pela sua conduta ética ao longo da vida, a associação do bairro preparou uma homenagem para você.",
        rareness: 4,
        condition: () =>
            game.personagem.idade >= 70 &&
            game.personagem.etica >= 65 &&
            !hasFlag("evt_homenagemComunidade"),
        onTrigger: () => {
            modificarAtributo("felicidade", 18);
            modificarAtributo("fama", 12);
            setFlag("evt_homenagemComunidade");
        },
        logText: "Você recebeu uma linda homenagem da comunidade pela sua integridade!",
        logType: "marco"
    },

    reflexaoCentenario: {
        title: "Um Século de História",
        message: "Você completou 100 anos! Familiares e jornais locais celebram sua longevidade.",
        rareness: 0,
        condition: () => game.personagem.idade >= 100 && !hasFlag("evt_centenario"),
        onTrigger: () => {
            modificarAtributo("felicidade", 25);
            modificarAtributo("fama", 25);
            setFlag("evt_centenario");
        },
        logText: "Você alcançou a marca histórica de 100 anos de vida!",
        logType: "marco"
    }
};
