(function () {
  "use strict";

  /* ---------- Helpers ---------- */
  const nfBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const nfPct = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const money = (v) => nfBRL.format(isFinite(v) ? v : 0);
  const pctStr = (v) => nfPct.format(isFinite(v) ? v : 0) + "%";

  const $ = (id) => document.getElementById(id);

  const ids = [
    "peso", "qtd", "horas", "min", "precoKg", "falha", "potencia", "precoKwh",
    "custoHoraMaq", "valorHoraMao", "minManual", "extras", "pct"
  ];
  const els = {};
  ids.forEach((id) => (els[id] = $(id)));

  const DEFAULTS = {
    peso: 50, qtd: 1, horas: 2, min: 30, precoKg: 120, falha: 5,
    potencia: 120, precoKwh: 0.95, custoHoraMaq: 1.5, valorHoraMao: 20,
    minManual: 10, extras: 2, pct: 100
  };

  let modo = "markup"; // 'markup' | 'margem'
  let ultimoResumo = "";
  let ultimoPreco = "R$ 0,00"; // apenas o valor do preço de venda

  /* ---------- Utilidades ---------- */
  function num(el) {
    const v = parseFloat(el.value);
    return isFinite(v) && v > 0 ? v : 0;
  }

  function fmtTempo(horas) {
    const totalMin = Math.round(horas * 60);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return h + "h " + String(m).padStart(2, "0") + "min";
  }

  /* Copia um texto para a área de transferência (com fallback). */
  async function copiarTexto(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = texto;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { /* mantém ok=false */ }
      document.body.removeChild(ta);
      return ok;
    }
  }

  /* Mostra feedback temporário no botão ("Copiado! ✓"). */
  function feedbackBotao(btn, ok) {
    const original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.textContent = ok ? "Copiado! ✓" : "Erro ao copiar";
    setTimeout(() => (btn.textContent = original), 1600);
  }

  /* ---------- Cálculo + render ---------- */
  function render() {
    const peso      = num(els.peso);
    const qtd       = Math.max(1, Math.round(num(els.qtd)));
    const horas     = num(els.horas) + num(els.min) / 60;
    const precoKg   = num(els.precoKg);
    const falhaPct  = num(els.falha);
    const potencia  = num(els.potencia);
    const precoKwh  = num(els.precoKwh);
    const custoHora = num(els.custoHoraMaq);
    const valorHora = num(els.valorHoraMao);
    const minManual = num(els.minManual);
    const extras    = num(els.extras);
    const pct       = num(els.pct);

    /* --- Custos por peça --- */
    const custoMaterial = (peso / 1000) * precoKg;
    const custoEnergia  = (potencia / 1000) * horas * precoKwh;
    const custoMaquina  = horas * custoHora;
    const custoMao      = (minManual / 60) * valorHora;

    const custoBase  = custoMaterial + custoEnergia + custoMaquina + custoMao + extras;
    const custoFalha = custoBase * (falhaPct / 100);
    const custoTotal = custoBase + custoFalha;

    /* --- Preço de venda --- */
    let preco;
    if (modo === "markup") {
      preco = custoTotal * (1 + pct / 100);
    } else {
      const m = Math.min(pct, 99.9) / 100;
      preco = custoTotal / (1 - m);
    }
    const lucro  = preco - custoTotal;
    const margem = preco > 0 ? (lucro / preco) * 100 : 0;

    /* --- Totais do lote --- */
    const custoLote = custoTotal * qtd;
    const lucroLote = lucro * qtd;
    const receitaLote = preco * qtd;
    const tempoLote = horas * qtd;

    /* ---------- Atualiza DOM ---------- */
    $("rPreco").textContent = money(preco);
    ultimoPreco = money(preco); // valor usado pelo botão "Copiar valor para pagamento"

    $("rChipLucro").textContent = "Lucro " + money(lucro) + " / peça";
    $("rChipLucro").className = "chip " + (lucro > 0 ? "good" : "bad");

    const chipMargem = $("rChipMargem");
    chipMargem.textContent = "Margem " + pctStr(margem);
    chipMargem.className = "chip " + (margem >= 30 ? "good" : margem > 0 ? "" : "bad");

    $("rCusto").textContent = money(custoTotal);
    $("rTempo").textContent = fmtTempo(tempoLote);
    $("rCustoLote").textContent = money(custoLote);
    $("rLucroLote").textContent = money(lucroLote);

    /* --- Composição do custo --- */
    const itens = [
      { nome: "Material",     valor: custoMaterial, cor: "#2ee6a8" },
      { nome: "Energia",      valor: custoEnergia,  cor: "#4aa8ff" },
      { nome: "Máquina",      valor: custoMaquina,  cor: "#a78bfa" },
      { nome: "Mão de obra",  valor: custoMao,      cor: "#ffb454" },
      { nome: "Extras",       valor: extras,        cor: "#f472b6" },
      { nome: "Perda/falha",  valor: custoFalha,    cor: "#ff6b6b" }
    ];

    const bar = $("bar");
    const legend = $("legend");
    bar.innerHTML = "";
    legend.innerHTML = "";

    itens.forEach((it) => {
      if (it.valor <= 0.000001) return;
      const p = custoTotal > 0 ? (it.valor / custoTotal) * 100 : 0;

      const seg = document.createElement("div");
      seg.className = "bseg";
      seg.style.width = p + "%";
      seg.style.background = it.cor;
      seg.title = it.nome + ": " + money(it.valor) + " (" + pctStr(p) + ")";
      bar.appendChild(seg);

      const li = document.createElement("li");
      li.innerHTML =
        '<span class="sw" style="background:' + it.cor + '"></span>' +
        '<span class="nm">' + it.nome + "</span>" +
        '<span class="vl">' + money(it.valor) + "</span>" +
        '<span class="pc">' + pctStr(p) + "</span>";
      legend.appendChild(li);
    });

    if (custoTotal <= 0) {
      const li = document.createElement("li");
      li.innerHTML = '<span class="nm" style="color:#3d6b8a">Preencha os dados para ver a composição do custo.</span>';
      legend.appendChild(li);
    }

    /* --- Resumo para copiar --- */
    ultimoResumo =
      "=== ORÇAMENTO DE IMPRESSÃO 3D ===\n" +
      "Peça: " + peso + " g | Tempo: " + fmtTempo(horas) + " | Qtd: " + qtd + "\n\n" +
      "CUSTOS POR PEÇA\n" +
      "- Material:     " + money(custoMaterial) + "\n" +
      "- Energia:      " + money(custoEnergia) + "\n" +
      "- Máquina:      " + money(custoMaquina) + "\n" +
      "- Mão de obra:  " + money(custoMao) + "\n" +
      "- Extras:       " + money(extras) + "\n" +
      "- Perda (" + falhaPct + "%): " + money(custoFalha) + "\n" +
      "CUSTO TOTAL:    " + money(custoTotal) + "\n\n" +
      "PRECIFICAÇÃO (" + (modo === "markup" ? "markup " + pct + "%" : "margem " + pct + "%") + ")\n" +
      "- Preço de venda: " + money(preco) + "\n" +
      "- Lucro/peça:     " + money(lucro) + "  (" + pctStr(margem) + ")\n\n" +
      "LOTE (" + qtd + " peças)\n" +
      "- Custo total:  " + money(custoLote) + "\n" +
      "- Receita:      " + money(receitaLote) + "\n" +
      "- Lucro total:  " + money(lucroLote) + "\n" +
      "- Tempo total:  " + fmtTempo(tempoLote);
  }

  /* ---------- Eventos ---------- */
  ids.forEach((id) => els[id].addEventListener("input", render));

  document.querySelectorAll("#modo button").forEach((btn) => {
    btn.addEventListener("click", () => {
      modo = btn.dataset.modo;
      document.querySelectorAll("#modo button").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      $("pctLabel").textContent =
        modo === "markup" ? "Markup desejado (%)" : "Margem desejada (%)";
      render();
    });
  });

  $("btnCopiar").addEventListener("click", async () => {
    feedbackBotao($("btnCopiar"), await copiarTexto(ultimoResumo));
  });

  /* Botão final: copia SOMENTE o valor do preço (para o cliente pagar) */
  $("btnCopiarValor").addEventListener("click", async () => {
    feedbackBotao($("btnCopiarValor"), await copiarTexto(ultimoPreco));
  });

  $("btnReset").addEventListener("click", () => {
    Object.keys(DEFAULTS).forEach((k) => (els[k].value = DEFAULTS[k]));
    modo = "markup";
    document.querySelectorAll("#modo button").forEach((b) => {
      b.classList.toggle("active", b.dataset.modo === "markup");
    });
    $("pctLabel").textContent = "Markup desejado (%)";
    render();
  });

  /* ---------- Inicialização ---------- */
  render();
})();
