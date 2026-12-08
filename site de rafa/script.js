
const procedimentos = document.querySelectorAll(".procedimento");

const quantidade = document.getElementById("quantidade");
const resumoTitulo = document.getElementById("resumo-titulo");
const resumoLista = document.getElementById("resumo-lista");
const botaoAgendar = document.getElementById("agendar-selecao");

function atualizarSelecao() {
    const selecionados = Array.from(procedimentos)
        .filter(item => item.checked)
        .map(item => item.value);

    quantidade.textContent = selecionados.length;

    if (selecionados.length === 0) {
        resumoTitulo.textContent = "Nenhum procedimento selecionado";
        resumoLista.textContent =
            "Escolha os procedimentos acima para continuar.";
        botaoAgendar.disabled = true;
        return;
    }

    resumoTitulo.textContent =
        selecionados.length === 1
            ? "1 procedimento selecionado"
            : `${selecionados.length} procedimentos selecionados`;

    resumoLista.textContent = selecionados.join(" • ");

    botaoAgendar.disabled = false;
}

procedimentos.forEach(item => {
    item.addEventListener("change", atualizarSelecao);
});

botaoAgendar.addEventListener("click", function () {

    const selecionados = Array.from(procedimentos)
        .filter(item => item.checked)
        .map(item => item.value);

    if (selecionados.length === 0) {
        alert("Selecione pelo menos um procedimento!");
        return;
    }

    const lista = selecionados
        .map(item => "• " + item)
        .join("\n");

    const mensagem =
`Olá! Tudo bem? Gostaria de solicitar um agendamento no Studio Bela Pele.

Procedimentos que desejo realizar:

${lista}

Poderia me informar os valores e os horários disponíveis?

Aguardo seu retorno!`;

    const telefone = "5575997055021";

    const link = `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;

    window.open(link, "_blank");
});

atualizarSelecao();
