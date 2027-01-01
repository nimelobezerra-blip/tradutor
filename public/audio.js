// Áudio compartilhado: identifica o idioma, transcreve e traduz. Chega pelo Atalho do iPhone, pelo menu Compartilhar do Android ou por arquivo.
window.AUDIO = ({ L, lang, S, base, put, play, dubbing, shut, PT, options, saveCfg, record }) => {
  const $ = (i) => document.getElementById(i), box = $("aud"), ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), droid = /Android/i.test(navigator.userAgent);
  const FIRST = { pt: "pt-BR", en: "en-US", es: "es-ES", zh: "zh-CN", no: "nb-NO", tl: "fil-PH" };
  const code = (iso) => FIRST[iso] || L.find((l) => base(l[0]) === iso)?.[0] || iso;
  const nome = (c) => L.find((l) => l[0] === c)?.[1].replace(/ \(.*/, "") || new Intl.DisplayNames("pt-BR", { type: "language" }).of(c);
  let job = 0, parts = [], from = "", sid = "", at = 0, install = null;
  const say = (t, busy) => { $("aSay").textContent = t; $("aSay").classList.toggle("busy", !!busy); };
  const b64 = (buf) => { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  $("aTo").innerHTML = options; $("aTo").value = S.aud || S.me;

  function open() { if (box.open) return; history.pushState({ v: 2 }, ""); box.showModal(); if (!parts.length) say("Escolha um áudio. O idioma dele é identificado sozinho."); }
  $("aX").onclick = () => history.back(); box.oncancel = (e) => { e.preventDefault(); history.back(); };
  box.onclose = () => { shut(); };
  $("mAud").onclick = open;

  // Corta em trechos de até 26 segundos, no ponto mais silencioso, para transcrever vários ao mesmo tempo
  async function split(buf) {
    const au = await new Promise((ok, no) => { const p = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 16000, 16000).decodeAudioData(buf, ok, no); p?.then?.(ok, no); });
    const r = au.sampleRate, n = au.length, x = new Float32Array(n); for (let c = 0; c < au.numberOfChannels; c++) { const d = au.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / au.numberOfChannels; }
    if (au.duration > 1800) throw Object.assign(Error("Este áudio passa de 30 minutos. Envie um mais curto."), { stop: true });
    const out = [], f = Math.round(r * 0.1);
    for (let a = 0; a < n;) {
      let b = n;
      if (n - a > 26 * r) { let best = 1e9; for (let i = a + 14 * r; i < a + 26 * r; i += f) { let e = 0; for (let j = Math.max(a, i - 2 * f); j < i + 3 * f; j++) e += x[j] * x[j]; if (e < best) { best = e; b = Math.round(i + f / 2); } } }
      if (b - a > r * 0.2) out.push(ESCUTA.wav([x.subarray(a, b)], r)); a = b;
    }
    return out;
  }
  // Texto longo vira parágrafos que cabem na tradução e na voz
  const paragraphs = (t) => { const out = [""]; for (const s of t.match(/[^.!?。？！…]+[.!?。？！…]*\s*|\S+/g) || [t]) { if (out.at(-1).length + s.length > 500 && out.at(-1)) out.push(""); out[out.length - 1] += s; } return out.map((x) => x.trim()).filter(Boolean); };

  function card(x) {
    if (!x.el) {
      x.el = document.createElement("article"); x.o = document.createElement("p"); x.o.className = "out"; x.b = document.createElement("button"); x.b.className = "say"; x.b.textContent = "Ouvir"; x.s = document.createElement("p"); x.s.className = "src";
      x.b.onclick = () => x.err ? translate(x, job) : play(x.b, x.out, x.to); x.el.append(x.o, x.b, x.s);
      const next = parts.slice(parts.indexOf(x) + 1).find((y) => y.el); $("aList").insertBefore(x.el, next?.el || null);
    }
    put(x.o, x.out || (x.err ? "A tradução falhou." : "…"), x.out ? x.to : "pt-BR"); put(x.s, x.same ? "" : x.src, from); x.s.hidden = x.same;
    x.b.textContent = x.err ? "Tentar de novo" : "Ouvir"; x.b.disabled = !x.out && !x.err;
  }
  async function translate(x, my) {
    const to = $("aTo").value; x.to = to; x.err = false; x.done ||= {}; x.same = base(to) === base(code(from)); x.out = x.same ? x.src : x.done[to] || ""; card(x);
    if (!x.out) try { const t = (await PT.translate(x.src, from, to, parts.slice(0, parts.indexOf(x)).filter((y) => y.src).slice(-2).map((y) => y.src).join("\n"))).text; x.done[to] = t; if (my !== job || x.to !== to) return; x.out = t; } catch (e) { if (my !== job || x.to !== to) return; x.err = true; say(e.message); }
    card(x);
  }
  function finish() {
    const ok = parts.filter((x) => x.src); if (!ok.length) return say("Não encontrei fala neste áudio.");
    const bad = ok.some((x) => x.err), to = $("aTo").value;
    if (!bad) say(ok[0].same ? `O áudio já está em ${nome(code(from)).toLowerCase()}. Aqui está o texto.` : `Áudio em ${nome(code(from)).toLowerCase()}, traduzido para ${nome(to).toLowerCase()}.`);
    $("aActs").hidden = false; $("aAll").hidden = ok.length < 2;
    if (!bad) record(sid, at, ok.map((x, i) => ({ id: i + 1, by: "them", from: code(from), to: x.to, src: x.src, out: x.out })));
  }
  async function run(get) {
    const my = ++job; shut(); parts = []; from = ""; sid = "a" + Date.now(); at = Date.now(); $("aList").textContent = ""; $("aActs").hidden = true; help(false); open(); say("Ouvindo o áudio…", true);
    try {
      const raw = await get(); if (my !== job) return;
      if (raw.byteLength > 16e6) throw Error("Áudio grande demais. Envie até 16 MB.");
      let segs = null; try { segs = await split(raw.slice(0)); } catch (e) { if (e.stop) throw e; } if (my !== job) return;
      const work = [];
      if (segs) {
        parts = segs.map(() => ({ src: "" }));
        const one = async (i) => { const d = await PT.hear(segs[i], from || "auto"); if (my !== job) return; segs[i] = null; if (!d.text) return; from ||= d.lang || "en"; parts[i].src = d.text; work.push(translate(parts[i], my)); };
        let i = 0; while (i < segs.length && !from) { await one(i++); if (my !== job) return; } // o primeiro trecho com fala diz o idioma
        if (from && i < segs.length) say(`Áudio em ${nome(code(from)).toLowerCase()}. Traduzindo…`, true);
        await Promise.all([0, 1, 2, 3].map(async () => { while (i < segs.length && my === job) await one(i++); }));
      } else { // o navegador não abre este formato: o servidor transcreve o arquivo inteiro
        const d = await PT.hear(b64(raw), "auto", true); if (my !== job) return; from = d.lang || "en"; parts = d.text ? paragraphs(d.text).map((src) => ({ src })) : []; for (const x of parts) work.push(translate(x, my));
      }
      if (parts.some((x) => x.src)) say(`Áudio em ${nome(code(from)).toLowerCase()}. Traduzindo…`, true);
      await Promise.all(work); if (my === job) finish();
    } catch (e) { if (my === job) say(e.message || "Não consegui abrir este áudio."); }
  }
  $("aTo").onchange = async () => { S.aud = $("aTo").value; saveCfg(); shut(); const my = job, ok = parts.filter((x) => x.src); if (!ok.length || $("aSay").classList.contains("busy") && $("aActs").hidden) { ok.forEach((x) => translate(x, my)); return; } const to = S.aud; say("Traduzindo…", true); await Promise.all(ok.map((x) => translate(x, my))); if (my === job && to === $("aTo").value) finish(); };
  $("aAll").onclick = async () => { await dubbing($("aAll"), parts.filter((x) => x.out)); if (!$("aAll").classList.contains("playing")) $("aAll").textContent = "Ouvir tudo"; };
  $("aCopy").onclick = async () => { try { await navigator.clipboard.writeText(parts.map((x) => x.out).filter(Boolean).join("\n\n")); $("aCopy").textContent = "Copiado"; } catch { $("aCopy").textContent = "Não deu para copiar"; } setTimeout(() => $("aCopy").textContent = "Copiar tradução", 2000); };

  // Arquivo: no iPhone o filtro por tipo esconde os .opus do WhatsApp, por isso fica sem filtro
  if (!ios) $("aFile").accept = "audio/*,video/mp4,.opus,.ogg,.oga,.m4a,.mp3,.wav,.aac,.amr";
  $("aPick").onclick = () => $("aFile").click(); $("aFile").onchange = () => { const f = $("aFile").files[0]; $("aFile").value = ""; if (f) run(() => f.arrayBuffer()); };
  const files = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
  addEventListener("dragover", (e) => { if (files(e)) { e.preventDefault(); box.classList.add("drop"); } }); addEventListener("dragleave", (e) => e.relatedTarget || box.classList.remove("drop"));
  addEventListener("drop", (e) => { box.classList.remove("drop"); const f = e.dataTransfer?.files[0]; if (!f) return; e.preventDefault(); if ($("home").hidden) return; run(() => f.arrayBuffer()); });

  /* ajuda: como enviar direto do WhatsApp, conforme o aparelho */
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); install = e; });
  function help(on) {
    $("aHelp").hidden = !on; $("aHelpB").setAttribute("aria-expanded", on); if (!on) return;
    $("aHelp").innerHTML = ios ? `<h3>Jeito simples, sem preparar nada</h3><p>No WhatsApp, segure o áudio, toque em <b>Encaminhar</b>, no ícone de <b>compartilhar</b> e em <b>Salvar em Arquivos</b>. Volte aqui, toque em <b>Escolher áudio</b> e pegue o arquivo.</p><h3>Jeito rápido: preparar o Atalho, uma vez só</h3><button class="do" data-copy>1. Copiar o meu link</button><button class="do" data-new>2. Abrir o app Atalhos</button>
<ol start="3"><li>No atalho novo, toque em <b>ⓘ</b> e ligue <b>Mostrar na Folha de Compartilhamento</b>.</li><li>Busque a ação <b>Obter Conteúdo de URL</b> e cole o link no lugar de URL.</li><li>Abra a setinha dessa ação. Em <b>Método</b>, escolha <b>POST</b>. Em <b>Corpo da Solicitação</b>, escolha <b>Arquivo</b>. Em <b>Arquivo</b>, escolha <b>Entrada do Atalho</b>.</li><li>Busque e adicione a ação <b>Abrir URLs</b>.</li><li>Dê o nome <b>Traduzir áudio</b> e toque em <b>OK</b>.</li></ol>
<h3>Depois, sempre assim</h3><p>No WhatsApp, segure o áudio, toque em <b>Encaminhar</b>, no ícone de <b>compartilhar</b> e em <b>Traduzir áudio</b>. Na primeira vez, toque em <b>Permitir</b>.</p><p>O link dá acesso ao seu tradutor. Não publique.</p>`
      : droid ? `<h3>Preparar o Android, uma vez só</h3><p>Instale o tradutor. Se o botão não funcionar, abra o menu do Chrome e toque em <b>Adicionar à tela inicial</b>.</p><button class="do" data-install>Instalar o tradutor</button><h3>Depois, sempre assim</h3><p>No WhatsApp, segure o áudio, toque em <b>Compartilhar</b> e em <b>Tradutor</b>.</p>`
      : `<h3>No computador</h3><p>No WhatsApp Web, baixe o áudio e arraste o arquivo para esta página.</p><h3>No celular</h3><p>Abra este site no celular e toque aqui de novo. Ele mostra como enviar direto pelo botão Compartilhar.</p>`;
    const q = (s) => $("aHelp").querySelector(s);
    if (q("[data-copy]")) { let link = ""; PT.shortcut().then((l) => link = l, () => {}); q("[data-copy]").onclick = async (e) => { const b = e.target; try { if (!link) throw 0; await navigator.clipboard.writeText(link); b.textContent = "1. Link copiado"; } catch { b.textContent = link ? "Não deu para copiar" : "Espere um instante e toque de novo"; } }; q("[data-new]").onclick = () => location.href = "shortcuts://create-shortcut"; }
    if (q("[data-install]")) q("[data-install]").onclick = async (e) => { if (install) { install.prompt(); install = null; } else e.target.textContent = "Use o menu do Chrome"; };
    $("aHelp").scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  $("aHelpB").onclick = () => help($("aHelp").hidden);

  navigator.serviceWorker?.register("/sw.js").catch(() => {});
  const id = new URLSearchParams(location.search).get("audio");
  if (id) {
    history.replaceState(null, "", "/");
    const MSG = { codigo: "O link do Atalho não vale mais. Toque em “Enviar direto do WhatsApp” e copie um novo.", grande: "Áudio grande demais. Envie até 16 MB.", vazio: ios ? "O Atalho abriu, mas o áudio não veio. Nele, em Corpo da Solicitação, escolha Arquivo e depois Entrada do Atalho. E use sempre pelo botão de compartilhar do WhatsApp." : "Não recebi nenhum áudio. Compartilhe de novo.", metodo: "Falta um ajuste no Atalho: em Obter Conteúdo de URL, abra a setinha e troque o Método de GET para POST.", navegador: "Esse link é para colar no app Atalhos, não para abrir no navegador. Toque em “Enviar direto do WhatsApp” para ver os passos.", limite: "Limite diário de áudios atingido.", instalar: "Instale o tradutor e compartilhe de novo." };
    if (/^[0-9a-f]{32}$/.test(id)) run(() => PT.received(id));
    else if (id === "local") run(async () => { const c = await caches.open("audio"), r = await c.match("/recebido-local"); if (!r) throw Error(MSG.vazio); const b = await r.arrayBuffer(); await c.delete("/recebido-local"); return b; });
    else { open(); say(MSG[id] || MSG.vazio); }
  }
};
