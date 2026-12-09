
const funcionarioSalvo = localStorage.getItem("funcionario");

if (funcionarioSalvo) {
    const funcionario = JSON.parse(funcionarioSalvo);

    const perfil = String(funcionario.perfil || "").toLowerCase();

    const linkFuncionarios = document.getElementById("linkFuncionarios");

    if (linkFuncionarios) {
        linkFuncionarios.style.display =
            perfil === "admin" ? "block" : "none";
    }
}
