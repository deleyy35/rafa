
const WHATSAPP = "5575997055021";

// Cadastro dos serviços.
// null significa que o preço ainda não foi definido.
const servicos = [
  { nome: "Axilas", preco: null },
  { nome: "Buço", preco: null },
  { nome: "Meia perna", preco: null },
  { nome: "Perna completa", preco: null },
  { nome: "Sobrancelhas", preco: null },
  { nome: "Braços", preco: null },
  { nome: "Costas", preco: null },
  { nome: "Abdômen", preco: null },
  { nome: "Virilha completa", preco: null }
];

const formatarPreco = valor => {
  if (valor === null) return "A consultar";

  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
};

function atualizarCatalogo() {
  document.querySelectorAll(".service-card").forEach(card => {
    const input = card.querySelector(".procedimento");
    const precoElemento = card.querySelector(".price");

    if (!input || !precoElemento) return;

    const servico = servicos.find(
      item => item.nome === input.value
    );

    if (servico) {
      precoElemento.textContent = formatarPreco(servico.preco);
    }
  });
}

function atualizarResumo() {
  const selecionados = [
    ...document.querySelectorAll(".procedimento:checked")
  ];

  const lista = selecionados.map(input =>
    servicos.find(item => item.nome === input.value)
  ).filter(Boolean);

  const quantidade = document.getElementById("quantidade");
  const titulo = document.getElementById("resumo-titulo");
  const listaResumo = document.getElementById("resumo-lista");
  const totalElemento = document.getElementById("total");
  const aviso = document.getElementById("aviso-preco");

  quantidade.textContent = lista.length;

  titulo.textContent = lista.length
    ? "Procedimentos selecionados"
    : "Nenhum procedimento selecionado";

  listaResumo.innerHTML = "";

  if (!lista.length) {
    const item = document.createElement("li");
    item.textContent = "Selecione um procedimento.";
    listaResumo.appendChild(item);
  } else {
    lista.forEach(servico => {
      const item = document.createElement("li");
      item.textContent =
        `${servico.nome} — ${formatarPreco(servico.preco)}`;

      listaResumo.appendChild(item);
    });
  }

  const existePrecoPendente = lista.some(
    servico => servico.preco === null
  );

  const total = lista.reduce(
    (soma, servico) => soma + (servico.preco ?? 0),
    0
  );

  if (lista.length === 0) {
    totalElemento.textContent = "R$ 0,00";
    aviso.textContent = "Selecione seus procedimentos.";
  } else if (existePrecoPendente) {
    totalElemento.textContent = "A consultar";
    aviso.textContent =
      "Um ou mais preços ainda precisam ser definidos.";
  } else {
    totalElemento.textContent = formatarPreco(total);
    aviso.textContent = "Total calculado automaticamente.";
  }
}

document.querySelectorAll(".procedimento").forEach(input => {
  input.addEventListener("change", atualizarResumo);
});

// Impede selecionar datas anteriores à data atual.
const campoData = document.getElementById("data");

const hoje = new Date();
const dataLocal = new Date(
  hoje.getTime() - hoje.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

campoData.min = dataLocal;

// Solicitação de agendamento
document.getElementById("form-agendamento")
  .addEventListener("submit", function(event) {

    event.preventDefault();

    const selecionados = [
      ...document.querySelectorAll(".procedimento:checked")
    ];

    if (selecionados.length === 0) {
      alert("Selecione pelo menos um procedimento.");
      document.getElementById("procedimentos").scrollIntoView({
        behavior: "smooth"
      });
      return;
    }

    const nome = document.getElementById("nome").value.trim();
    const data = document.getElementById("data").value;
    const horario = document.getElementById("horario").value;

    if (!nome || !data || !horario) {
      alert("Preencha todos os campos.");
      return;
    }

    const servicosSelecionados = selecionados.map(input => {
      const servico = servicos.find(
        item => item.nome === input.value
      );

      return servico
        ? `${servico.nome}: ${formatarPreco(servico.preco)}`
        : input.value;
    });

    const lista = selecionados.map(input =>
      servicos.find(item => item.nome === input.value)
    ).filter(Boolean);

    const existePrecoPendente = lista.some(
      servico => servico.preco === null
    );

    const total = lista.reduce(
      (soma, servico) => soma + (servico.preco ?? 0),
      0
    );

    const mensagem = [
      "Olá! Gostaria de solicitar um agendamento no Studio Bela Pele.",
      "",
      `Nome: ${nome}`,
      "",
      "Procedimentos:",
      ...servicosSelecionados,
      "",
      `Total: ${
        existePrecoPendente
          ? "A consultar"
          : formatarPreco(total)
      }`,
      "",
      `Data desejada: ${data.split("-").reverse().join("/")}`,
      `Horário desejado: ${horario}`,
      "",
      "Gostaria de confirmar a disponibilidade e os valores."
    ].join("\n");

    const link =
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;

    window.open(link, "_blank", "noopener,noreferrer");
  });

atualizarCatalogo();
atualizarResumo();
