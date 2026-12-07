
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "index.html";
}

const formulario = document.getElementById("formCliente");
const mensagem = document.getElementById("mensagem");
const botaoSalvar = document.getElementById("btnSalvar");

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const cliente = {
        nome: document.getElementById("nome").value.trim(),
        cpf: document.getElementById("cpf").value.trim(),
        telefone: document.getElementById("telefone").value.trim(),
        email: document.getElementById("email").value.trim(),
        observacoes: document.getElementById("observacoes").value.trim()
    };

    mensagem.textContent = "Salvando cliente...";
    mensagem.style.color = "#ad8060";
    botaoSalvar.disabled = true;

    try {
        const resposta = await fetch("/api/Clientes", {
            method: "POST",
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
                    : dados.mensagem || "Não foi possível cadastrar o cliente."
            );
        }

        mensagem.textContent = "Cliente cadastrado com sucesso!";
        mensagem.style.color = "green";

        formulario.reset();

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
