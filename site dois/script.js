const WHATSAPP = "5575997055021";
const CHAVE_PIX = "danfonseca0907@gmail.com";
const PIX_TITULAR = "RAFAELA VIEIRA";
const PIX_CIDADE = "CRUZ DAS ALMAS";

// Cadastro dos serviços conforme tabela de preços.
const servicos = [
  { nome: "Axilas", preco: 22.00 },
  { nome: "Buço", preco: 15.00 },
  { nome: "Queixo", preco: 15.00 },
  { nome: "Rosto (áreas selecionadas)", preco: 25.00, aPartirDe: true },
  { nome: "Braços completos", preco: 35.00 },
  { nome: "Meia perna", preco: 35.00 },
  { nome: "Pernas completas", preco: 60.00 },
  { nome: "Virilha simples", preco: 35.00 },
  { nome: "Virilha cavada", preco: 40.00 },
  { nome: "Virilha completa", preco: 50.00 }
];

let payloadPixAtual = "";

const formatarPreco = (valor, aPartirDe = false) => {
  if (valor === null) return "A consultar";

  const valorFormatado = valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  return aPartirDe ? `A partir de ${valorFormatado}` : valorFormatado;
};

// Montagem do código Pix padrão Banco Central (BR Code)
function montarCampoEMV(id, valor) {
  const tamanho = String(valor.length).padStart(2, "0");
  return `${id}${tamanho}${valor}`;
}

function calcularCRC16(payload) {
  let crc = 0xFFFF;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      } else {
        crc = (crc << 1) & 0xFFFF;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function gerarPayloadPix(valorNumerico = null) {
  const gui = montarCampoEMV("00", "br.gov.bcb.pix");
  const chave = montarCampoEMV("01", CHAVE_PIX);
  const conta = montarCampoEMV("26", `${gui}${chave}`);

  const partes = [
    montarCampoEMV("00", "01"),
    conta,
    montarCampoEMV("52", "0000"),
    montarCampoEMV("53", "986")
  ];

  if (valorNumerico && valorNumerico > 0) {
    partes.push(montarCampoEMV("54", valorNumerico.toFixed(2)));
  }

  partes.push(
    montarCampoEMV("58", "BR"),
    montarCampoEMV("59", PIX_TITULAR.slice(0, 25)),
    montarCampoEMV("60", PIX_CIDADE.slice(0, 15)),
    montarCampoEMV("62", montarCampoEMV("05", "***"))
  );

  const semCRC = `${partes.join("")}6304`;
  return `${semCRC}${calcularCRC16(semCRC)}`;
}

function atualizarPix(valorFixo, textoValor) {
  payloadPixAtual = gerarPayloadPix(valorFixo);

  const qrImg = document.getElementById("pix-qrcode-img");
  const valorQrTexto = document.getElementById("pix-valor-qr");

  if (qrImg) {
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(payloadPixAtual)}`;
  }

  if (valorQrTexto) {
    valorQrTexto.textContent = textoValor;
  }
}

function copiarTexto(texto, mensagemSucesso) {
  const feedback = document.getElementById("pix-feedback");

  const exibirConfirmacao = () => {
    feedback.textContent = mensagemSucesso;
    feedback.classList.add("copiado");

    setTimeout(() => {
      feedback.textContent = "Chave E-mail • Titular: Rafaela Vieira";
      feedback.classList.remove("copiado");
    }, 3500);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(texto).then(exibirConfirmacao).catch(() => {
      copiarFallback(texto, exibirConfirmacao);
    });
  } else {
    copiarFallback(texto, exibirConfirmacao);
  }
}

function copiarFallback(texto, callback) {
  const area = document.createElement("textarea");
  area.value = texto;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  document.body.removeChild(area);
  callback();
}

document.getElementById("btn-copiar-chave")
  .addEventListener("click", () => {
    copiarTexto(CHAVE_PIX, "Chave Pix copiada com sucesso!");
  });

document.getElementById("btn-copiar-payload")
  .addEventListener("click", () => {
    copiarTexto(payloadPixAtual, "Código Pix Copia e Cola copiado!");
  });

function atualizarCatalogo() {
  document.querySelectorAll(".service-card").forEach(card => {
    const input = card.querySelector(".procedimento");
    const precoElemento = card.querySelector(".price");

    if (!input || !precoElemento) return;

    const servico = servicos.find(
      item => item.nome === input.value
    );

    if (servico) {
      precoElemento.textContent = formatarPreco(servico.preco, servico.aPartirDe);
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
        `${servico.nome} — ${formatarPreco(servico.preco, servico.aPartirDe)}`;

      listaResumo.appendChild(item);
    });
  }

  const existePrecoPendente = lista.some(
    servico => servico.preco === null
  );

  const existeAPartirDe = lista.some(
    servico => servico.aPartirDe === true
  );

  const total = lista.reduce(
    (soma, servico) => soma + (servico.preco ?? 0),
    0
  );

  if (lista.length === 0) {
    totalElemento.textContent = "R$ 0,00";
    aviso.textContent = "Selecione seus procedimentos.";
    atualizarPix(null, "Livre (digite no app)");
  } else if (existePrecoPendente) {
    totalElemento.textContent = "A consultar";
    aviso.textContent =
      "Um ou mais preços ainda precisam ser definidos.";
    atualizarPix(null, "Livre (digite no app)");
  } else if (existeAPartirDe) {
    totalElemento.textContent = `A partir de ${formatarPreco(total)}`;
    aviso.textContent = "Inclui procedimento com valor inicial (sujeito à avaliação da área).";
    atualizarPix(null, `A partir de ${formatarPreco(total)} (digite no app)`);
  } else {
    totalElemento.textContent = formatarPreco(total);
    aviso.textContent = "Total calculado automaticamente.";
    atualizarPix(total, formatarPreco(total));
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
        ? `${servico.nome}: ${formatarPreco(servico.preco, servico.aPartirDe)}`
        : input.value;
    });

    const lista = selecionados.map(input =>
      servicos.find(item => item.nome === input.value)
    ).filter(Boolean);

    const existePrecoPendente = lista.some(
      servico => servico.preco === null
    );

    const existeAPartirDe = lista.some(
      servico => servico.aPartirDe === true
    );

    const total = lista.reduce(
      (soma, servico) => soma + (servico.preco ?? 0),
      0
    );

    let textoTotal = formatarPreco(total);
    if (existePrecoPendente) {
      textoTotal = "A consultar";
    } else if (existeAPartirDe) {
      textoTotal = `A partir de ${formatarPreco(total)}`;
    }

    const mensagem = [
      "Olá! Gostaria de solicitar um agendamento com Rafaela Vieira.",
      "",
      `Nome: ${nome}`,
      "",
      "Procedimentos:",
      ...servicosSelecionados,
      "",
      `Total: ${textoTotal}`,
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