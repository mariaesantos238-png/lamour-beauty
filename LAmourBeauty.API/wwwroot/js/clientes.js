
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "index.html";
}

const tabelaClientes = document.getElementById("tabelaClientes");
const campoBusca = document.getElementById("pesquisaCliente");
const quantidadeClientes = document.getElementById("quantidadeClientes");

let clientes = [];

async function carregarClientes() {
    try {
        const resposta = await fetch("/api/Clientes", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!resposta.ok) {
            throw new Error(dados ||"Não foi possível carregar os clientes.");
        }

        clientes = await resposta.json();
        renderizarClientes(clientes);

    } catch (erro) {
        console.error(erro);

        tabelaClientes.innerHTML = `
            <tr>
                <td colspan="4">Erro ao carregar os clientes.</td>
            </tr>
        `;

        quantidadeClientes.textContent = "Erro ao carregar clientes.";
    }
}

function renderizarClientes(lista) {
    tabelaClientes.innerHTML = "";

    quantidadeClientes.textContent =
        `${lista.length} cliente(s) encontrado(s)`;

    if (lista.length === 0) {
        tabelaClientes.innerHTML = `
            <tr>
                <td colspan="4">Nenhum cliente encontrado.</td>
            </tr>
        `;
        return;
    }

    lista.forEach(cliente => {
        const linha = document.createElement("tr");

        const nome = document.createElement("td");
        nome.textContent = cliente.nome;

        const telefone = document.createElement("td");
        telefone.textContent = cliente.telefone || "Não informado";

        const cpf = document.createElement("td");
        cpf.textContent = cliente.cpf || "Não informado";

        const acoes = document.createElement("td");

        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.className = "acao editar";

        botaoEditar.addEventListener("click", function () {
            window.location.href = `editar-cliente.html?id=${cliente.id}`;
        });

        acoes.appendChild(botaoEditar);
        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.className = "acao excluir";

        botaoExcluir.addEventListener("click", async function () {
            const confirmar = confirm(
                `Deseja realmente excluir a cliente ${cliente.nome}?`
            );

            if (!confirmar) return;

            try {
                const resposta = await fetch(`/api/Clientes/${cliente.id}`, {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                const dados = await resposta.text();

                if (!resposta.ok) {
                    throw new Error(
                        typeof dados === "string"
                            ? dados
                            : dados.mensagem || "Não foi possível excluir a cliente."
                    );
                }

                alert("Cliente excluído com sucesso!");
                carregarClientes();

            } catch (erro) {
                alert(erro.message);
            }
        });

        acoes.appendChild(botaoExcluir);
        linha.appendChild(nome);
        linha.appendChild(telefone);
        linha.appendChild(cpf);
        linha.appendChild(acoes);

        tabelaClientes.appendChild(linha);
    });
}

campoBusca.addEventListener("input", function () {
    const termo = campoBusca.value.toLowerCase().trim();

    const filtrados = clientes.filter(cliente =>
        (cliente.nome || "").toLowerCase().includes(termo) ||
        (cliente.cpf || "").includes(termo)
    );

    renderizarClientes(filtrados);
});

document.getElementById("btnSair").addEventListener("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("funcionario");
    window.location.href = "index.html";
});
document.getElementById("btnCadastrar").addEventListener("click", function () {
    window.location.href = "cadastro-cliente.html";
});

carregarClientes();
