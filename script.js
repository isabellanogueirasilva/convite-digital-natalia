/* ======================================
   1. ELEMENTOS PRINCIPAIS
====================================== */

const $ = (id) => document.getElementById(id);

const enterButton = $("botaoEntrar");
const hero = $("capa");
const content = $("content");


/* ======================================
   2. CONFIGURAÇÕES DO CONVITE
====================================== */

const CONFIG = {
  // Informe o número com código do país + DDD + número.
  // Exemplo: 5541999999999
  // Deixe vazio para permitir que o convidado escolha o contato.
  whatsapp: "",

  mensagem:
    "Olá! Confirmo minha presença na festa de 15 anos da Natália, no dia 23/01/2027 às 19h30. Meu nome é: ",

  dataFesta: "2027-01-23T19:30:00-03:00",

  // Fim da festa (usado no calendário e na contagem).
  fimFesta: "2027-01-24T00:00:00-03:00",

  local: "Life Eventos 2023, R. Olindo Sequinel, 275 – Capão Raso, Curitiba – PR",

  cronograma: [
    ["19h30", "Recepção dos convidados"],
    ["20h15", "Entrada da debutante"],
    ["20h30", "Homenagens e brinde"],
    ["20h45", "Valsa"],
    ["21h15", "Jantar"],
    ["22h15", "Parabéns e bolo"],
    ["22h45", "Pista de dança"],
    ["00h00", "Encerramento"]
  ]
};


/* ======================================
   3. ABERTURA DO CONVITE
====================================== */

let conviteAberto = false;

function mostrarConteudo() {
  if (!hero || !content || conviteAberto) return;

  conviteAberto = true;

  hero.hidden = true;

  content.classList.add("visible");

  window.scrollTo({
    top: 0,
    behavior: "auto"
  });

  content.focus({
    preventScroll: true
  });

  iniciarFuncoesConvite();
}

if (enterButton && hero && content) {

  enterButton.addEventListener("click", () => {

    if (enterButton.disabled || conviteAberto) return;

    enterButton.disabled = true;

    hero.classList.add("saindo");

    let aberturaConcluida = false;

    function finalizarAbertura() {
      if (aberturaConcluida) return;

      aberturaConcluida = true;

      mostrarConteudo();
    }

    hero.addEventListener(
      "transitionend",
      (evento) => {
        if (
          evento.target === hero &&
          evento.propertyName === "opacity"
        ) {
          finalizarAbertura();
        }
      },
      { once: true }
    );

    // Segurança caso a animação não termine normalmente.
    setTimeout(finalizarAbertura, 1200);

  });

}


/* ======================================
   4. CONTAGEM REGRESSIVA
====================================== */

let timerContagem = null;

function iniciarContagem() {

  const alvo = new Date(CONFIG.dataFesta).getTime();

  const elementos = {
    dias: $("dias"),
    horas: $("horas"),
    minutos: $("minutos"),
    segundos: $("segundos")
  };

  function atualizarContagem() {

    const agora = Date.now();
    const resto = Math.max(0, alvo - agora);

    const totalSegundos = Math.floor(resto / 1000);

    const valores = {
      dias: Math.floor(totalSegundos / 86400),
      horas: Math.floor(totalSegundos / 3600) % 24,
      minutos: Math.floor(totalSegundos / 60) % 60,
      segundos: totalSegundos % 60
    };

    Object.entries(valores).forEach(([id, valor]) => {

      if (elementos[id]) {
        elementos[id].textContent =
          String(valor).padStart(2, "0");
      }

    });

    if (resto === 0) {

      const titulo = $("contagem-titulo");

      if (titulo) {
        titulo.textContent = "A celebração começou";
      }

      if (titulo && agora >= new Date(CONFIG.fimFesta).getTime()) {
        titulo.textContent = "Obrigada por celebrar comigo";
      }

      if (agora >= new Date(CONFIG.fimFesta).getTime()) {
        clearInterval(timerContagem);
      }
    }

  }

  timerContagem = setInterval(atualizarContagem, 1000);

  atualizarContagem();

}


/* ======================================
   5. CONFIRMAÇÃO PELO WHATSAPP
====================================== */

function configurarWhatsApp() {

  const whatsapp = $("whatsapp");

  if (!whatsapp) return;

  const numero = CONFIG.whatsapp.replace(/\D/g, "");

  const campo = $("nome-convidado");

  function atualizarLink() {
    const nome = campo ? campo.value.trim() : "";
    const mensagem = encodeURIComponent(CONFIG.mensagem + nome);

    whatsapp.href = numero
      ? `https://wa.me/${numero}?text=${mensagem}`
      : `https://wa.me/?text=${mensagem}`;
  }

  if (campo) campo.addEventListener("input", atualizarLink);

  atualizarLink();

}


/* ======================================
   6. CRONOGRAMA
====================================== */

function montarCronograma() {

  const cronograma = $("cronograma");

  if (!cronograma) return;

  const itens = CONFIG.cronograma.map(([hora, etapa]) => {

    const item = document.createElement("li");

    const horario = document.createElement("time");
    horario.textContent = hora;

    const descricao = document.createElement("span");
    descricao.textContent = etapa;

    item.append(horario, descricao);

    return item;

  });

  cronograma.replaceChildren(...itens);

}


/* ======================================
   7. ANIMAÇÕES DAS SEÇÕES
====================================== */

let observadorSecoes = null;

function iniciarRevelacao() {

  const elementos = document.querySelectorAll(
    "#content .revelar"
  );

  if (!("IntersectionObserver" in window)) {
    elementos.forEach((elemento) => {
      elemento.classList.add("visivel");
    });

    return;
  }

  observadorSecoes = new IntersectionObserver(
    (entradas, observador) => {

      entradas.forEach((entrada) => {

        if (entrada.isIntersecting) {

          entrada.target.classList.add("visivel");

          observador.unobserve(entrada.target);

        }

      });

    },
    {
      threshold: 0.05,
      rootMargin: "0px 0px -35px 0px"
    }
  );

  elementos.forEach((elemento) => {
    observadorSecoes.observe(elemento);
  });

}


/* ======================================
   8. MENU E NAVEGAÇÃO SUAVE
====================================== */

function iniciarMenu() {

  const links = document.querySelectorAll("#content .menu-links a");
  const menu = document.querySelector("#content .menu-links");

  if (!links.length) return;

  const suave = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

  // Menu e logo.
  document.querySelectorAll('#content a[href^="#"]').forEach((link) => {

    link.addEventListener("click", (evento) => {

      const seletor = link.getAttribute("href");
      const destino = document.querySelector(seletor);

      if (!destino) return;

      evento.preventDefault();

      destino.scrollIntoView({ behavior: suave, block: "start" });

      history.replaceState(null, "", seletor);

    });

  });

  // Seção da página -> item do menu correspondente.
  // Mantenha na mesma ordem das seções na página.
  const grupos = {
    "inicio": "inicio",
    "mensagem": "inicio",
    "data": "data",
    "local": "data",
    "dress-code": "dress-code",
    "confirmacao": "confirmacao",
    "presentes": "presentes",
    "cronograma-secao": "cronograma-secao"
  };

  let atual = "";

  function marcarAtivo() {

    const referencia = window.innerHeight * 0.35;
    let id = "inicio";

    Object.keys(grupos).forEach((secao) => {
      if ($(secao).getBoundingClientRect().top <= referencia) {
        id = grupos[secao];
      }
    });

    const noFim = window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;

    if (noFim) id = "cronograma-secao";

    if (id === atual) return;

    atual = id;

    links.forEach((link) => {

      const ativo = link.getAttribute("href") === `#${id}`;

      link.classList.toggle("ativo", ativo);

      if (ativo) {
        link.setAttribute("aria-current", "location");

        // No celular, mantém o item atual visível no menu.
        menu.scrollTo({
          left: link.offsetLeft - menu.offsetLeft -
            (menu.clientWidth - link.offsetWidth) / 2,
          behavior: suave
        });
      } else {
        link.removeAttribute("aria-current");
      }

    });

  }

  window.addEventListener("scroll", marcarAtivo, { passive: true });

  marcarAtivo();

}


/* ======================================
   CALENDÁRIO E ENDEREÇO
====================================== */

function configurarExtras() {

  const formatar = (data) =>
    new Date(data).toISOString().replace(/[-:]|\.\d{3}/g, "");

  const inicio = formatar(CONFIG.dataFesta);
  const fim = formatar(CONFIG.fimFesta);
  const titulo = "XV da Natália";

  $("agenda-arquivo")?.addEventListener("click", () => {

    const texto = (valor) => valor.replace(/([,;\\])/g, "\\$1");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//XV Natalia//Convite//PT-BR",
      "BEGIN:VEVENT",
      "UID:xv-natalia-20270123@convite",
      `DTSTAMP:${formatar(Date.now())}`,
      `DTSTART:${inicio}`,
      `DTEND:${fim}`,
      `SUMMARY:${texto(titulo)}`,
      `LOCATION:${texto(CONFIG.local)}`,
      `DESCRIPTION:${texto("Traje: preto obrigatório.")}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const url = URL.createObjectURL(
      new Blob([ics], { type: "text/calendar;charset=utf-8" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "xv-natalia.ics";
    document.body.append(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  });

  $("copiar-endereco")?.addEventListener("click", async () => {

    const aviso = $("aviso-copia");

    try {
      await navigator.clipboard.writeText(CONFIG.local);
      aviso.textContent = "Endereço copiado.";
    } catch {
      aviso.textContent = "Não foi possível copiar. Selecione o endereço acima.";
    }

  });

}


/* ======================================
   9. INICIALIZAÇÃO DO CONVITE
====================================== */

function iniciarFuncoesConvite() {

  iniciarContagem();

  configurarWhatsApp();

  montarCronograma();

  iniciarRevelacao();

  iniciarMenu();

  configurarExtras();

}


/* ======================================
   10. PONTOS DE LUZ DA CAPA
====================================== */

function iniciarLuzes(canvas, quantidade) {

  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  const reduzMovimento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const dpr = Math.min(
    window.devicePixelRatio || 1,
    2
  );

  let largura = 0;
  let altura = 0;

  let pontos = [];

  let frame = 0;
  let visivel = false;


  function criarPonto(noFundo) {

    return {

      x: Math.random() * largura,

      y: noFundo
        ? altura + 10
        : Math.random() * altura,

      raio: Math.random() * 1.5 + 0.5,

      vx: (Math.random() - 0.5) * 0.06,

      vy: -(Math.random() * 0.14 + 0.03),

      fase: Math.random() * Math.PI * 2,

      ritmo: Math.random() * 0.02 + 0.006,

      halo: Math.random() < 0.3

    };

  }


  function medir() {

    const caixa = canvas.getBoundingClientRect();

    if (!caixa.width || !caixa.height) return;

    largura = caixa.width;
    altura = caixa.height;

    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(altura * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    pontos = Array.from(
      { length: quantidade },
      () => criarPonto(false)
    );

    desenhar();

  }


  function desenhar() {

    ctx.clearRect(0, 0, largura, altura);

    pontos.forEach((p) => {

      if (!reduzMovimento) {

        p.x += p.vx;
        p.y += p.vy;

        p.fase += p.ritmo;

        if (p.y < -10) {
          Object.assign(p, criarPonto(true));
        }

      }

      const brilho =
        0.25 +
        0.75 * (
          Math.sin(p.fase) * 0.5 + 0.5
        );


      if (p.halo) {

        const r = p.raio * 7;

        const gradiente = ctx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          r
        );

        gradiente.addColorStop(
          0,
          `rgba(243, 223, 180, ${0.35 * brilho})`
        );

        gradiente.addColorStop(
          1,
          "rgba(243, 223, 180, 0)"
        );

        ctx.fillStyle = gradiente;

        ctx.beginPath();

        ctx.arc(
          p.x,
          p.y,
          r,
          0,
          Math.PI * 2
        );

        ctx.fill();

      }


      ctx.fillStyle =
        `rgba(243, 223, 180, ${0.85 * brilho})`;

      ctx.beginPath();

      ctx.arc(
        p.x,
        p.y,
        p.raio,
        0,
        Math.PI * 2
      );

      ctx.fill();

    });

  }


  function animar() {

    desenhar();

    frame = requestAnimationFrame(animar);

  }


  function atualizar() {

    const deveRodar =
      visivel &&
      !document.hidden &&
      !reduzMovimento &&
      !hero.hidden;

    if (deveRodar && !frame) {

      frame = requestAnimationFrame(animar);

    } else if (!deveRodar && frame) {

      cancelAnimationFrame(frame);

      frame = 0;

    }

  }


  if ("IntersectionObserver" in window) {

    const observador = new IntersectionObserver((entradas) => {

      visivel = entradas[0].isIntersecting;

      atualizar();

    });

    observador.observe(canvas);

  } else {

    visivel = true;

  }


  document.addEventListener(
    "visibilitychange",
    atualizar
  );


  if ("ResizeObserver" in window) {

    const observadorTamanho = new ResizeObserver(() => {

      medir();

      atualizar();

    });

    observadorTamanho.observe(canvas);

  } else {

    window.addEventListener("resize", () => {

      medir();

      atualizar();

    });

    medir();

    atualizar();

  }

}


/* ======================================
   11. INICIALIZAÇÃO DAS LUZES
====================================== */

const telaPequena = window.matchMedia(
  "(max-width: 480px)"
).matches;

iniciarLuzes(
  $("luzesCapa"),
  telaPequena ? 34 : 50
);