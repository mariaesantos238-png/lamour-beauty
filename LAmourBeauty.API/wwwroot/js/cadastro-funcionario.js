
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
const formulario = document.getElementById("formFuncionario");

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const funcionario = {
        nome: document.getElementById("nome").value.trim(),
        email: document.getElementById("email").value.trim(),
        senhaHash: document.getElementById("senha").value,
        perfil: document.getElementById("perfil").value,
        ativo: true
    };

    try {
        const resposta = await fetch("/api/Funcionarios", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(funcionario)
        });

        const dados = await resposta.text();

        if (!resposta.ok) {
            throw new Error(dados || "Não foi possível cadastrar o funcionário.");
        }

        alert("Funcionário cadastrado com sucesso!");

        window.location.href = "funcionarios.html";

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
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
