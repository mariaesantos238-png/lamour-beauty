
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "index.html";
}

const parametros = new URLSearchParams(window.location.search);
const clienteId = parametros.get("id");

const formulario = document.getElementById("formCliente");
const mensagem = document.getElementById("mensagem");
const botaoSalvar = document.getElementById("btnSalvar");

if (!clienteId) {
    alert("Cliente não identificado.");
    window.location.href = "clientes.html";
}

async function carregarCliente() {
    try {
        const resposta = await fetch(`/api/Clientes/${clienteId}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os dados da cliente.");
        }

        const cliente = await resposta.json();

        document.getElementById("nome").value = cliente.nome || "";
        document.getElementById("cpf").value = cliente.cpf || "";
        document.getElementById("telefone").value = cliente.telefone || "";
        document.getElementById("email").value = cliente.email || "";
        document.getElementById("observacoes").value = cliente.observacoes || "";

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.style.color = "#c0392b";
    }
}

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const cliente = {
        id: Number(clienteId),
        nome: document.getElementById("nome").value.trim(),
        cpf: document.getElementById("cpf").value.trim(),
        telefone: document.getElementById("telefone").value.trim(),
        email: document.getElementById("email").value.trim(),
        observacoes: document.getElementById("observacoes").value.trim()
    };

    mensagem.textContent = "Salvando alterações...";
    mensagem.style.color = "#ad8060";
    botaoSalvar.disabled = true;

    try {
        const resposta = await fetch(`/api/Clientes/${clienteId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(cliente)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                typeof dados === "string"
                    ? dados
                    : dados.mensagem || "Não foi possível atualizar a cliente."
            );
        }

        mensagem.textContent = "Cliente atualizado com sucesso!";
        mensagem.style.color = "green";

        setTimeout(() => {
            window.location.href = "clientes.html";
        }, 1200);

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.style.color = "#c0392b";

    } finally {
        botaoSalvar.disabled = false;
    }
});

document.getElementById("btnSair").addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("funcionario");
    window.location.href = "index.html";
});

if (clienteId) {
    carregarCliente();
}
