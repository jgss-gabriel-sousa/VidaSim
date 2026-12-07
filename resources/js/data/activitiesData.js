import { game } from "./gameData.js";
import { modificarAtributo, rand, setFlag } from "../funcs.js";

export const activitiesData = [
    {
        id: "estudar",
        nome: "Estudar",
        descricao: "Melhora inteligência e desempenho escolar/profissional (+estresse, -diversão).",
        idadeMin: 6,
        custoEnergia: 25,
        custo: () => 0,
        disponivel: () => game.personagem.idade >= 6,
        executar: () => {
            const ganhoInt = rand(2, 4);
            modificarAtributo("inteligencia", ganhoInt);
            modificarAtributo("estresse", rand(3, 6));
            modificarAtributo("diversao", -rand(4, 7));
            if (game.personagem.educacaoAtual) {
                modificarAtributo("desempenhoEscolar", rand(6, 12));
            }
            return {
                texto: `Você dedicou tempo aos estudos (+${ganhoInt} Inteligência).`,
                tipo: "positivo"
            };
        }
    },
    {
        id: "academia",
        nome: "Fazer Academia",
        descricao: "Fortalece saúde, força e vitalidade, além de aliviar o estresse.",
        idadeMin: 14,
        custoEnergia: 30,
        custo: () => (game.personagem.idade < 18 ? 0 : 120),
        disponivel: () => game.personagem.idade >= 14,
        executar: () => {
            modificarAtributo("saude", rand(4, 7));
            modificarAtributo("forca", rand(2, 5));
            modificarAtributo("vitalidade", rand(1, 3));
            modificarAtributo("estresse", -rand(4, 8));
            modificarAtributo("diversao", rand(3, 6));
            return {
                texto: "Você treinou forte na academia e se sentiu mais disposto.",
                tipo: "positivo"
            };
        }
    },
    {
        id: "descansar",
        nome: "Descansar / Meditar",
        descricao: "Recupera energia, reduz estresse e melhora saúde e felicidade.",
        idadeMin: 4,
        custoEnergia: 0,
        custo: () => 0,
        disponivel: () => game.personagem.idade >= 4,
        executar: () => {
            const ganhoEnergia = rand(20, 30);
            modificarAtributo("energia", ganhoEnergia);
            modificarAtributo("estresse", -rand(8, 15));
            modificarAtributo("felicidade", rand(3, 6));
            modificarAtributo("saude", rand(1, 3));
            return {
                texto: `Você tirou um tempo para descansar e recuperou +${ganhoEnergia}% de energia.`,
                tipo: "positivo"
            };
        }
    },
    {
        id: "sairAmigos",
        nome: "Sair com Amigos",
        descricao: "Aumenta bastante diversão, social, felicidade e carisma.",
        idadeMin: 8,
        custoEnergia: 20,
        custo: () => (game.personagem.idade < 16 ? 0 : 80),
        disponivel: () => game.personagem.idade >= 8,
        executar: () => {
            modificarAtributo("diversao", rand(14, 22));
            modificarAtributo("social", rand(16, 24));
            modificarAtributo("felicidade", rand(6, 12));
            modificarAtributo("carisma", rand(2, 4));
            modificarAtributo("estresse", -rand(5, 10));
            return {
                texto: "Você saiu com amigos, deu boas risadas e recarregou o ânimo!",
                tipo: "positivo"
            };
        }
    },
    {
        id: "irMedico",
        nome: "Ir ao Médico",
        descricao: "Consulta e check-up para recuperar bastante saúde.",
        idadeMin: 0,
        custoEnergia: 15,
        custo: () => (game.personagem.idade < 18 ? 0 : 250),
        disponivel: () => true,
        executar: () => {
            const ganho = rand(10, 18);
            modificarAtributo("saude", ganho);
            return {
                texto: `Você fez um check-up médico e recuperou +${ganho}% de saúde.`,
                tipo: "positivo"
            };
        }
    },
    {
        id: "trabalharExtra",
        nome: "Fazer Trabalho Extra",
        descricao: "Gera renda extra imediata, mas consome bastante energia e reduz diversão.",
        idadeMin: 18,
        custoEnergia: 35,
        custo: () => 0,
        disponivel: () => game.personagem.idade >= 18 && !game.personagem.aposentado,
        executar: () => {
            const base = game.personagem.carreira ? 900 : 450;
            const ganho = base + rand(100, 400);
            modificarAtributo("dinheiro", ganho);
            modificarAtributo("estresse", rand(8, 14));
            modificarAtributo("diversao", -rand(8, 12));
            modificarAtributo("felicidade", -rand(2, 5));
            return {
                texto: `Você fez horas extras e ganhou R$ ${ganho.toLocaleString("pt-BR")}.`,
                tipo: "neutro"
            };
        }
    },
    {
        id: "loteria",
        nome: "Apostar na Loteria",
        descricao: "Habilita chance de ganhar na loteria nos próximos eventos.",
        idadeMin: 18,
        custoEnergia: 10,
        custo: () => 50,
        disponivel: () => game.personagem.idade >= 18,
        executar: () => {
            setFlag("apostouNaLoteria", true);
            modificarAtributo("diversao", rand(4, 8));
            modificarAtributo("felicidade", rand(1, 3));
            return {
                texto: "Você comprou um bilhete de loteria. Agora é torcer pela sorte!",
                tipo: "neutro"
            };
        }
    }
];
