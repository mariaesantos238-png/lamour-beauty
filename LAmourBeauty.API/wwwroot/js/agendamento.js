
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "index.html";
}

const cabecalho = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
};

const formulario = document.getElementById("formAgendamento");
const clienteSelect = document.getElementById("clienteId");
const funcionarioSelect = document.getElementById("funcionarioId");
const statusSelect = document.getElementById("status");
const tituloPagina = document.getElementById("tituloPagina");
const btnSalvar = document.getElementById("btnSalvar");

const parametros = new URLSearchParams(window.location.search);
const agendamentoId = parametros.get("id");

let modoEdicao = Boolean(agendamentoId);

// Carregar clientes
async function carregarClientes() {
    try {
        const resposta = await fetch("/api/Clientes", {
            headers: cabecalho
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os clientes.");
        }

        const clientes = await resposta.json();

        clientes.forEach(cliente => {
            const opcao = document.createElement("option");

            opcao.value = cliente.id ?? cliente.Id;
            opcao.textContent = cliente.nome ?? cliente.Nome;

            clienteSelect.appendChild(opcao);
        });

    } catch (erro) {
        alert(erro.message);
    }
}

// Carregar profissionais ativos
async function carregarFuncionarios() {
    try {
        const resposta = await fetch("/api/Funcionarios", {
            headers: cabecalho
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os profissionais.");
        }

        const funcionarios = await resposta.json();

        funcionarios
            .filter(funcionario => funcionario.ativo ?? funcionario.Ativo)
            .forEach(funcionario => {
                const opcao = document.createElement("option");

                opcao.value = funcionario.id ?? funcionario.Id;
                opcao.textContent = funcionario.nome ?? funcionario.Nome;

                funcionarioSelect.appendChild(opcao);
            });

    } catch (erro) {
        alert(erro.message);
    }
}

// Carregar agendamento para edição
async function carregarAgendamento() {
    try {
        const resposta = await fetch(`/api/Agendamentos/${agendamentoId}`, {
            headers: cabecalho
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar o agendamento.");
        }

        const agendamento = await resposta.json();

        document.getElementById("clienteId").value =
            agendamento.clienteId ?? agendamento.ClienteId;

        document.getElementById("funcionarioId").value =
            agendamento.funcionarioId ?? agendamento.FuncionarioId;

        document.getElementById("procedimento").value =
            agendamento.procedimento ?? agendamento.Procedimento;

        document.getElementById("valor").value =
            agendamento.valor ?? agendamento.Valor;

        document.getElementById("duracaoMinutos").value =
            agendamento.duracaoMinutos ?? agendamento.DuracaoMinutos;

        const data = agendamento.data ?? agendamento.Data;
        document.getElementById("data").value = data.substring(0, 10);

        const horario = agendamento.horarioInicio ?? agendamento.HorarioInicio;
        document.getElementById("horarioInicio").value = horario.substring(0, 5);

        statusSelect.value = agendamento.status ?? agendamento.Status;

        tituloPagina.textContent = "Editar agendamento";
        btnSalvar.textContent = "Salvar alterações";

    } catch (erro) {
        alert(erro.message);
    }
}

// Salvar agendamento
formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const horario = document.getElementById("horarioInicio").value;

    const dados = {
        clienteId: Number(clienteSelect.value),
        funcionarioId: Number(funcionarioSelect.value),
        procedimento: document.getElementById("procedimento").value,
        valor: Number(document.getElementById("valor").value),
        duracaoMinutos: Number(document.getElementById("duracaoMinutos").value),
        data: document.getElementById("data").value,
        horarioInicio: horario.length === 5 ? horario + ":00" : horario,
        status: modoEdicao ? statusSelect.value : "Agendado"
    };

    try {
        btnSalvar.disabled = true;
        btnSalvar.textContent = "Salvando...";

        const resposta = await fetch(
            modoEdicao
                ? `/api/Agendamentos/${agendamentoId}`
                : "/api/Agendamentos",
            {
                method: modoEdicao ? "PUT" : "POST",
                headers: cabecalho,
                body: JSON.stringify(dados)
            }
        );

        const mensagem = await resposta.text();

        if (!resposta.ok) {
            throw new Error(mensagem || "Não foi possível salvar o agendamento.");
        }

        alert(
            modoEdicao
                ? "Agendamento atualizado com sucesso!"
                : "Agendamento cadastrado com sucesso!"
        );

        window.location.href = "agenda.html";

    } catch (erro) {
        alert(erro.message);
    } finally {
        btnSalvar.disabled = false;
        btnSalvar.textContent = modoEdicao
            ? "Salvar alterações"
            : "Salvar agendamento";
    }
});

// Botão voltar
document.getElementById("btnVoltar").addEventListener("click", function () {
    window.location.href = "agenda.html";
});

// Sair do sistema
document.getElementById("btnSair").addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("funcionario");
    window.location.href = "index.html";
});

// Inicialização
async function iniciarPagina() {
    await carregarClientes();
    await carregarFuncionarios();

    if (modoEdicao) {
        await carregarAgendamento();
    }
}

iniciarPagina();
