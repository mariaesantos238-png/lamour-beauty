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
const tabelaFuncionarios = document.getElementById("tabelaFuncionarios");
const campoBusca = document.getElementById("pesquisaFuncionario");
const quantidadeFuncionarios = document.getElementById("quantidadeFuncionarios");

let funcionarios = [];

async function carregarFuncionarios() {
    try {
        const resposta = await fetch("/api/Funcionarios", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os funcionários. Verifique se você está logado como administrador.");
        }

        funcionarios = await resposta.json();
        renderizarFuncionarios(funcionarios);

    } catch (erro) {
        console.error(erro);
        tabelaFuncionarios.innerHTML = `
            <tr>
                <td colspan="5">${erro.message}</td>
            </tr>
        `;
        quantidadeFuncionarios.textContent = "Erro ao carregar funcionários.";
    }
}


function renderizarFuncionarios(lista) {
    tabelaFuncionarios.innerHTML = "";

    quantidadeFuncionarios.textContent =
        `${lista.length} funcionário(s) encontrado(s)`;

    if (lista.length === 0) {
        tabelaFuncionarios.innerHTML = `
            <tr>
                <td colspan="5">Nenhum funcionário encontrado.</td>
            </tr>
        `;
        return;
    }

    lista.forEach(funcionario => {
        const linha = document.createElement("tr");

        const nome = document.createElement("td");
        nome.textContent = funcionario.nome;

        const email = document.createElement("td");
        email.textContent = funcionario.email;

        const perfil = document.createElement("td");
        perfil.textContent = funcionario.perfil;

        const status = document.createElement("td");
        status.textContent = funcionario.ativo ? "Ativo" : "Inativo";

        const acoes = document.createElement("td");

        // Botão editar
        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.className = "acao editar";

        botaoEditar.addEventListener("click", function () {
            window.location.href =
                `editar-funcionario.html?id=${funcionario.id}`;
        });

        acoes.appendChild(botaoEditar);

        // Botão ativar/desativar
        const botaoStatus = document.createElement("button");

        botaoStatus.textContent = funcionario.ativo
            ? "Desativar"
            : "Ativar";

        botaoStatus.className = "acao status";

        botaoStatus.addEventListener("click", async function () {
            const acao = funcionario.ativo ? "desativar" : "ativar";

            const confirmar = confirm(
                `Deseja realmente ${acao} o funcionário ${funcionario.nome}?`
            );

            if (!confirmar) return;

            try {
                const resposta = await fetch(
                    `/api/Funcionarios/${funcionario.id}/status`,
                    {
                        method: "PATCH",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

                const dados = await resposta.text();

                if (!resposta.ok) {
                    throw new Error(dados || "Não foi possível alterar o status.");
                }

                alert("Status atualizado com sucesso!");
                carregarFuncionarios();

            } catch (erro) {
                alert(erro.message);
                console.error(erro);
            }
        });

        acoes.appendChild(botaoStatus);

        linha.appendChild(nome);
        linha.appendChild(email);
        linha.appendChild(perfil);
        linha.appendChild(status);
        linha.appendChild(acoes);

        tabelaFuncionarios.appendChild(linha);
    });
}


campoBusca.addEventListener("input", function () {
    const termo = campoBusca.value.toLowerCase().trim();

    const filtrados = funcionarios.filter(funcionario =>
        (funcionario.nome || "").toLowerCase().includes(termo) ||
        (funcionario.email || "").toLowerCase().includes(termo)
    );

    renderizarFuncionarios(filtrados);
});

document.getElementById("btnSair").addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("funcionario");
    window.location.href = "index.html";
});

document.getElementById("btnCadastrar").addEventListener("click", function () {
    window.location.href = "cadastro-funcionario.html";
});

carregarFuncionarios();
