
const tokenAgenda = localStorage.getItem("token");

if (!tokenAgenda) {
    window.location.href = "index.html";
}

const diasCalendario = document.getElementById("diasCalendario");
const listaAgenda = document.getElementById("listaAgenda");
const mesAtual = document.getElementById("mesAtual");

const hoje = new Date();
let mesSelecionado = hoje.getMonth();
let anoSelecionado = hoje.getFullYear();
let agendamentos = [];

const nomesMeses = [
    "JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL",
    "MAIO", "JUNHO", "JULHO", "AGOSTO",
    "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"
];

// Carregar agendamentos
async function carregarAgendamentos() {
    try {
        const resposta = await fetch("/api/Agendamentos", {
            headers: {
                "Authorization": `Bearer ${tokenAgenda}`
            }
        });

        if (!resposta.ok) {
            throw new Error("Erro ao buscar agendamentos.");
        }

        agendamentos = await resposta.json();

        renderizarCalendario();
        renderizarLista();

    } catch (erro) {
        console.error(erro);

        diasCalendario.innerHTML =
            "<p>Não foi possível carregar o calendário.</p>";

        listaAgenda.innerHTML =
            "<p>Verifique sua conexão com a API.</p>";
    }
}

// Obter data do agendamento
function obterData(item) {
    const valor = String(item.data ?? item.Data ?? "").split("T")[0];
    const partes = valor.split("-");

    if (partes.length !== 3) return null;

    return {
        ano: Number(partes[0]),
        mes: Number(partes[1]) - 1,
        dia: Number(partes[2])
    };
}

// Renderizar calendário
function renderizarCalendario() {
    diasCalendario.innerHTML = "";
    mesAtual.textContent = nomesMeses[mesSelecionado];

    const primeiroDia = new Date(
        anoSelecionado, mesSelecionado, 1
    ).getDay();

    const totalDias = new Date(
        anoSelecionado, mesSelecionado + 1, 0
    ).getDate();

    const deslocamento = (primeiroDia + 6) % 7;

    for (let i = 0; i < deslocamento; i++) {
        const vazio = document.createElement("div");
        vazio.className = "dia vazio";
        diasCalendario.appendChild(vazio);
    }

    for (let dia = 1; dia <= totalDias; dia++) {
        const compromissos = agendamentos.filter(item => {
            const data = obterData(item);
            const status = String(item.status ?? item.Status ?? "").toLowerCase();

            return data &&
                data.ano === anoSelecionado &&
                data.mes === mesSelecionado &&
                data.dia === dia &&
                status !== "cancelado";
        });

        const elemento = document.createElement("div");

        elemento.className = compromissos.length
            ? "dia com-agendamento"
            : "dia";

        const numero = document.createElement("span");
        numero.className = "numero";
        numero.textContent = String(dia).padStart(2, "0");

        elemento.appendChild(numero);

        if (compromissos.length > 0) {
            const cliente = document.createElement("span");
            cliente.className = "cliente-dia";
            cliente.textContent =
                compromissos[0].cliente?.nome ||
                compromissos[0].Cliente?.Nome ||
                "Agendado";

            elemento.appendChild(cliente);
        }

        elemento.addEventListener("click", () => {
            renderizarLista(dia);
        });

        diasCalendario.appendChild(elemento);
    }
}

// Renderizar lista de agendamentos
function renderizarLista(diaSelecionado = null) {
    listaAgenda.innerHTML = "";

    const compromissos = agendamentos.filter(item => {
        const data = obterData(item);
        const status = String(item.status ?? item.Status ?? "").toLowerCase();

        return data &&
            data.ano === anoSelecionado &&
            data.mes === mesSelecionado &&
            (!diaSelecionado || data.dia === diaSelecionado) &&
            status !== "cancelado";
    });

    if (compromissos.length === 0) {
        listaAgenda.innerHTML =
            "<p>Nenhum agendamento encontrado para este período.</p>";
        return;
    }

    compromissos.sort((a, b) =>
        String(a.data ?? a.Data).localeCompare(String(b.data ?? b.Data)) ||
        String(a.horarioInicio ?? a.HorarioInicio)
            .localeCompare(String(b.horarioInicio ?? b.HorarioInicio))
    );

    compromissos.forEach(item => {
        const data = obterData(item);

        const nome =
            item.cliente?.nome ||
            item.Cliente?.Nome ||
            "Cliente";

        const horario = String(
            item.horarioInicio ?? item.HorarioInicio ?? ""
        ).substring(0, 5);

        const id = item.id ?? item.Id;

        const dataFormatada =
            `${String(data.dia).padStart(2, "0")}/${String(data.mes + 1).padStart(2, "0")}`;

        const card = document.createElement("div");
        card.className = "item-agenda";

        const dataElemento = document.createElement("span");
        dataElemento.className = "data";
        dataElemento.textContent = dataFormatada;

        const clienteElemento = document.createElement("span");
        clienteElemento.className = "cliente";
        clienteElemento.textContent = `${nome} - ${horario}`;

        card.appendChild(dataElemento);
        card.appendChild(clienteElemento);

        // Botão para editar
        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.className = "btn-editar";

        botaoEditar.addEventListener("click", () => {
            window.location.href = `agendamento.html?id=${id}`;
        });


        card.appendChild(botaoEditar);

        // Botão para cancelar
        const botaoCancelar = document.createElement("button");
        botaoCancelar.textContent = "Cancelar";
        botaoCancelar.className = "btn-cancelar";

        botaoCancelar.addEventListener("click", async () => {
            const confirmar = confirm(
                "Tem certeza de que deseja cancelar este agendamento?"
            );

            if (!confirmar) return;

            try {
                const resposta = await fetch(
                    `/api/Agendamentos/${id}/cancelar`,
                    {
                        method: "PATCH",
                        headers: {
                            "Authorization": `Bearer ${tokenAgenda}`
                        }
                    }
                );

                const mensagem = await resposta.text();

                if (!resposta.ok) {
                    throw new Error(mensagem || "Não foi possível cancelar.");
                }

                alert("Agendamento cancelado com sucesso!");

                await carregarAgendamentos();

            } catch (erro) {
                alert(erro.message);
            }
        });

        card.appendChild(botaoCancelar);

        listaAgenda.appendChild(card);

    });
}

// Novo agendamento
document.getElementById("btnNovoAgendamento").addEventListener("click", () => {
    window.location.href = "agendamento.html";
});

// Sair do sistema
document.getElementById("btnSair").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("funcionario");
    window.location.href = "index.html";
});

// Inicializar
carregarAgendamentos();
