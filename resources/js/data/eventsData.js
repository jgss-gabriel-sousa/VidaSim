import { game } from "./gameData.js";
import { setFlag, hasFlag } from "../funcs.js";

export const eventsData = {
    empregoNovo: {
        title: "Proposta de Emprego",
        message: "Você recebeu uma oferta para trabalhar como entregador.",
        rareness: 0,
        condition: () => game.personagem.idade >= 18 && !hasFlag("empregoNovo"),
        onTrigger: () => {
            game.personagem.dinheiro += 300;
            setFlag("empregoNovo");
        },
        modifier: "trabalhando"
    },

    loteria: {
        title: "Bilhete Premiado",
        message: "Você ganhou R$1000 na loteria!",
        rareness: 20,
        condition: () => hasFlag("apostouNaLoteria"),
        onTrigger: () => {
            game.personagem.dinheiro += 1000;
        }
    },

    universidade: {
        title: "Ingresso na Universidade",
        message: "Você terminou o ensino médio. O que deseja fazer?",
        rareness: 5,
        condition: () => game.personagem.idade >= 18 && !hasFlag("trabalhando"),
        onTrigger: () => {
        Swal.fire({
            title: "Ingresso na Universidade",
            html: "Você terminou o ensino médio. O que deseja fazer?",
            showCancelButton: false,
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false,
            buttonsStyling: false,
            customClass: {
                popup: 'swal-wide'
            },
            didOpen: () => {
                const swalContent = Swal.getHtmlContainer();

                const op1 = document.createElement("button");
                op1.textContent = "Fazer faculdade";
                op1.className = "swal2-confirm swal2-styled";
                op1.onclick = () => {
                    game.educacaoFormal = 2;
                    game.personagem.inteligencia += 10;
                    game.personagem.dinheiro -= 1000;
                    Swal.close();
                };

                const op2 = document.createElement("button");
                op2.textContent = "Começar a trabalhar";
                op2.className = "swal2-confirm swal2-styled";
                op2.onclick = () => {
                    game.educacaoFormal = 1;
                    game.personagem.dinheiro += 300;
                    game.personagem.felicidade += 5;
                    Swal.close();
                };

                const op3 = document.createElement("button");
                op3.textContent = "Viajar pelo mundo";
                op3.className = "swal2-confirm swal2-styled";
                op3.onclick = () => {
                    game.personagem.felicidade += 15;
                    game.personagem.dinheiro -= 500;
                    game.personagem.saude -= 5;
                    Swal.close();
                };

                swalContent.appendChild(op1);
                swalContent.appendChild(document.createElement("br"));
                swalContent.appendChild(op2);
                swalContent.appendChild(document.createElement("br"));
                swalContent.appendChild(op3);
            }
        });
        }
    },
};
