const token = localStorage.getItem("token");
const funcionarioSalvo = localStorage.getItem("funcionario");

if (!token || !funcionarioSalvo) {
    window.location.href = "index.html";
}

const funcionarioLogado = JSON.parse(funcionarioSalvo);

if (funcionarioLogado.perfil !== "Admin") {
    alert("Acesso permitido somente para administradores.");
    window.location.href = "dashboard.html";
}

const parametros = new URLSearchParams(window.location.search);
const funcionarioId = parametros.get("id");

const formulario = document.getElementById("formFuncionario");

async function carregarFuncionario() {
    if (!funcionarioId) {
        alert("Funcionário não identificado.");
        window.location.href = "funcionarios.html";
        return;
    }

    try {
        const resposta = await fetch(`/api/Funcionarios/${funcionarioId}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os dados do funcionário.");
        }

        const funcionario = await resposta.json();

        document.getElementById("nome").value = funcionario.nome;
        document.getElementById("email").value = funcionario.email;
        document.getElementById("perfil").value = funcionario.perfil;

    } catch (erro) {
        alert(erro.message);
        console.error(erro);
    }
}

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const funcionario = {
        id: Number(funcionarioId),
        nome: document.getElementById("nome").value.trim(),
        email: document.getElementById("email").value.trim(),
        perfil: document.getElementById("perfil").value
    };

    try {
        const resposta = await fetch(`/api/Funcionarios/${funcionarioId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(funcionario)
        });

        const dados = await resposta.text();

        if (!resposta.ok) {
            throw new Error(dados || "Não foi possível atualizar o funcionário.");
        }

        alert("Funcionário atualizado com sucesso!");
        window.location.href = "funcionarios.html";

    } catch (erro) {
        alert(erro.message);
        console.error(erro);
    }
});

document.getElementById("btnVoltar").addEventListener("click", function () {
    window.location.href = "funcionarios.html";
});

document.getElementById("btnSair").addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("funcionario");
    window.location.href = "index.html";
});

carregarFuncionario();
