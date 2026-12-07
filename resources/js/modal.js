export function showEventModal({ title, message, imageUrl = null, choices = null }) {
    return new Promise((resolve) => {
        const backdrop = document.getElementById("event-modal-backdrop");
        const titleEl = document.getElementById("modal-title");
        const messageEl = document.getElementById("modal-message");
        const imageEl = document.getElementById("modal-image");
        const actionsEl = document.getElementById("modal-actions");

        if (!backdrop || !titleEl || !messageEl || !actionsEl) {
            resolve(null);
            return;
        }

        titleEl.textContent = title ?? "";
        messageEl.textContent = message ?? "";

        if (imageEl) {
            if (imageUrl) {
                imageEl.src = imageUrl;
                imageEl.alt = title ?? "Evento";
                imageEl.classList.remove("hidden");
                imageEl.onerror = () => {
                    imageEl.classList.add("hidden");
                };
            } else {
                imageEl.removeAttribute("src");
                imageEl.classList.add("hidden");
            }
        }

        actionsEl.innerHTML = "";

        const fechar = (resultado) => {
            backdrop.classList.add("hidden");
            actionsEl.innerHTML = "";
            resolve(resultado);
        };

        const opcoes = Array.isArray(choices) && choices.length > 0
            ? choices
            : [{ label: "Continuar", effect: null }];

        for (const opcao of opcoes) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "modal-btn";
            btn.textContent = opcao.label;
            btn.addEventListener("click", () => fechar(opcao));
            actionsEl.appendChild(btn);
        }

        backdrop.classList.remove("hidden");
        const primeiroBotao = actionsEl.querySelector("button");
        primeiroBotao?.focus();
    });
}
