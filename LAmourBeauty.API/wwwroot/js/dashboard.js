
const token = localStorage.getItem("token");
const funcionarioSalvo = localStorage.getItem("funcionario");

if (!token) {
    window.location.href = "index.html";
}

const funcionario = funcionarioSalvo
    ? JSON.parse(funcionarioSalvo)
    : null;

const saudacao = document.getElementById("saudacao");
const listaAgendamentos = document.getElementById("listaAgendamentos");

if (funcionario) {
    saudacao.textContent = `Olá, ${funcionario.nome || "Profissional"}`;
}

const cabecalho = {
    "Authorization": `Bearer ${token}`
};

async function carregarDashboard() {
    try {
        const resposta = await fetch("/api/Dashboard", {
            headers: cabecalho
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar o Dashboard.");
        }

        const dados = await resposta.json();

        document.getElementById("totalClientes").textContent =
            dados.clientesCadastrados ?? 0;

        document.getElementById("agendamentosHoje").textContent =
            dados.agendamentosHoje ?? 0;

        document.getElementById("agendamentosConcluidos").textContent =
            dados.agendamentosConcluidos ?? 0;

        document.getElementById("agendamentosCancelados").textContent =
            dados.agendamentosCancelados ?? 0;

    } catch (erro) {
        console.error("Erro no Dashboard:", erro);
    }
}

async function carregarAgendamentos() {
    try {
        const resposta = await fetch("/api/Agendamentos", {
            headers: cabecalho
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os agendamentos.");
        }

        const dados = await resposta.json();

        const hoje = new Date().toISOString().split("T")[0];

        const agendamentosDeHoje = dados
            .filter(item => {
                const data = String(item.data || "").split("T")[0];

                return data === hoje &&
                    String(item.status || "").toLowerCase() !== "cancelado";
            })
            .sort((a, b) =>
                String(a.horarioInicio).localeCompare(
                    String(b.horarioInicio)
                )
            );

        listaAgendamentos.innerHTML = "";

        if (agendamentosDeHoje.length === 0) {
            listaAgendamentos.innerHTML =
                "<p>Não há agendamentos para hoje.</p>";
            return;
        }

        agendamentosDeHoje.forEach(item => {
            const horario = String(item.horarioInicio || "--:--").substring(0, 5);
            const nomeCliente = item.cliente?.nome || "Cliente";

            const card = document.createElement("div");
            card.className = "agendamento";

            const horarioElement = document.createElement("span");
            horarioElement.className = "horario";
            horarioElement.textContent = horario;

            const nomeElement = document.createElement("span");
            nomeElement.className = "nome";
            nomeElement.textContent = nomeCliente;

            card.appendChild(horarioElement);
            card.appendChild(nomeElement);

            listaAgendamentos.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro nos agendamentos:", erro);
        listaAgendamentos.innerHTML =
            "<p>Não foi possível carregar os agendamentos.</p>";
    }
}

document.getElementById("btnSair").addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("funcionario");
    window.location.href = "index.html";
});

carregarDashboard();
carregarAgendamentos();
