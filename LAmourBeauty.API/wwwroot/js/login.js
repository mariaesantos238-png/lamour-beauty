
const API_URL = "/api/Auth/login";

const formulario = document.getElementById("loginForm");
const mensagem = document.getElementById("mensagem");
const botaoEntrar = document.getElementById("btnEntrar");

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value;

    mensagem.textContent = "Verificando acesso...";
    mensagem.style.color = "#ad7062";

    botaoEntrar.disabled = true;

    try {
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                senha: senha
            })
        });

        const texto = await resposta.text();

        let dados;

        try {
            dados = JSON.parse(texto);
        } catch {
            dados = texto;
        }

        if (!resposta.ok) {
            const erro = typeof dados === "string"
                ? dados
                : dados.mensagem || "E-mail ou senha inválidos.";

            throw new Error(erro);
        }

        localStorage.setItem("token", dados.token);

        localStorage.setItem(
            "funcionario",
            JSON.stringify(dados.funcionario)
        );
       
      

        mensagem.textContent = "Login realizado com sucesso!";
        mensagem.style.color = "green";

        window.location.href = "dashboard.html";

    } catch (erro) {
        mensagem.textContent = erro.message ||
            "Não foi possível realizar o login.";

        mensagem.style.color = "#c0392b";

    } finally {
        botaoEntrar.disabled = false;
    }
});
