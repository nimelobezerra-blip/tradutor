// Ligação pela internet: cada pessoa fala no seu idioma e ouve a tradução.
{
const $ = (i) => document.getElementById(i);
const L = [["pt-BR","Português (Brasil)"],["pt-PT","Português (Portugal)"],["en-US","English (US)"],["en-GB","English (UK)"],["es-ES","Español (España)"],["es-MX","Español (México)"],["fr-FR","Français"],["de-DE","Deutsch"],["it-IT","Italiano"],["nl-NL","Nederlands"],["pl-PL","Polski"],["ro-RO","Română"],["sv-SE","Svenska"],["uk-UA","Українська"],["ru-RU","Русский"],["tr-TR","Türkçe"],["ar-SA","العربية"],["hi-IN","हिन्दी"],["zh-CN","中文"],["ja-JP","日本語"],["ko-KR","한국어"]];
const PT = {
  title: "Ligação pela internet", intro: "Sem chip e sem número. Você cria a ligação, manda o link e a outra pessoa entra pelo navegador.", mine: "Eu falo", other: "A outra pessoa fala", start: "Criar ligação", starting: "Criando…", home: "Voltar", ask: "Sair da ligação?", askP: "A ligação termina para os dois.", askG: "Você pode voltar pelo mesmo link enquanto a ligação estiver aberta.", stay: "Continuar na ligação",
  note: "As falas viram texto e são traduzidas. A voz que cada um ouve é sintética.",
  gTitle: "Você foi convidado para uma ligação", gIntro: "Fale no seu idioma. A outra pessoa recebe traduzido, e você ouve a resposta no seu idioma.", gStart: "Entrar na ligação", gNote: "Suas falas são transcritas e traduzidas. A voz que você vai ouvir é sintética, não é a da pessoa. Use Chrome, Edge ou Safari e permita o microfone.",
  room: "Ligação", share: "Mande este link para a outra pessoa", copy: "Copiar link", copied: "Copiado", wa: "Entre na nossa ligação traduzida: ",
  wait: "Esperando a outra pessoa entrar…", waitHost: "Esperando quem criou a ligação…", live: "Conectados. Podem falar.", left: "A outra pessoa saiu. Ela pode voltar pelo mesmo link.", again: "Conexão caiu. Tentando de novo…", over: "Ligação encerrada.",
  gone: "Esta ligação já terminou ou o link não existe.", busy: "Já há duas pessoas nesta ligação.", talking: "A outra pessoa está falando…", hearing: "Tocando a tradução…",
  micOn: "Ouvindo você", micOff: "Ligar microfone", end: "Desligar", back: "Sair", type: "Ou escreva aqui", send: "Enviar", listen: "Ouvir",
  noMic: "Este navegador não reconhece fala. Escreva no campo.", denied: "O microfone está bloqueado. Libere nas permissões do navegador ou escreva no campo.", rapido: "Muitas falas em pouco tempo. Espere um instante.", traducao: "Não consegui traduzir. Repita, por favor.", login: "Entre com a sua senha na tela inicial primeiro.",
};
const EN = {
  gTitle: "You are invited to a call", gIntro: "Speak your language. The other person gets it translated, and you hear the reply in your language.", gStart: "Join the call", gNote: "What you say is transcribed and translated. The voice you will hear is synthetic, not the person's own. Use Chrome, Edge or Safari and allow the microphone.",
  mine: "I speak", home: "Back", ask: "Leave the call?", askG: "You can come back with the same link while the call is open.", stay: "Stay in the call", room: "Call", waitHost: "Waiting for the host…", live: "Connected. You can speak.", left: "The other person left. They can come back.", again: "Connection lost. Trying again…", over: "Call ended.",
  gone: "This call has ended or the link is not valid.", busy: "There are already two people in this call.", talking: "The other person is speaking…", hearing: "Playing the translation…",
  micOn: "Listening to you", micOff: "Turn on microphone", end: "Hang up", back: "Leave", type: "Or type here", send: "Send", listen: "Listen",
  noMic: "This browser cannot recognise speech. Please type instead.", denied: "The microphone is blocked. Allow it in the browser settings, or type instead.", rapido: "Too many messages. Please wait a moment.", traducao: "I could not translate that. Please repeat.",
};
const read = (s, k, d) => { try { return JSON.parse(s.getItem(k)) ?? d; } catch { return d; } }, write = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch {} };
const rnd = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
const pw = read(localStorage, "lig", {}).pw || "", cfg = read(localStorage, "trad.cfg", {});
let id = location.hash.match(/^#([0-9a-f]{32})$/)?.[1] || "";
let key = id ? read(sessionStorage, "sala." + id, "") : "";
const guest = !!id && !key;
let lang = guest ? (L.find((l) => l[0] === navigator.language) || L.find((l) => l[0].slice(0, 2) === navigator.language.slice(0, 2)) || L[2])[0] : cfg.me || "pt-BR";
let T = PT;

const opts = (s, v) => { s.replaceChildren(...L.map(([c, n]) => new Option(n, c, false, c === v))); s.value = v; if (!s.value) s.value = L[0][0]; };
function words() {
  T = guest && !lang.startsWith("pt") ? { ...PT, ...EN } : PT;
  document.documentElement.lang = T === PT ? "pt-BR" : "en";
  $("lt").textContent = guest ? T.gTitle : T.title; $("lp").textContent = guest ? T.gIntro : T.intro; $("ln").textContent = guest ? T.gNote : T.note;
  $("l1").textContent = T.mine; $("l2").textContent = T.other; $("start").textContent = guest ? T.gStart : T.start; $("home").textContent = T.home; $("home").hidden = guest;
  $("rt").textContent = T.room; $("sh").textContent = T.share; $("copy").textContent = T.copy; $("txt").placeholder = T.type; $("txt").setAttribute("aria-label", T.type); $("send").textContent = T.send; $("end").textContent = over ? T.back : T.end; $("back").textContent = T.home; $("aq").textContent = T.ask; $("ap").textContent = guest ? T.askG : T.askP; $("stay").textContent = T.stay; $("go").textContent = T.back; micUI();
}
const say = (t) => { $("st").textContent = t; };

/* voz recebida: uma de cada vez, com o microfone em pausa para não ouvir a si mesmo */
const player = new Audio(), queue = [], voices = new Map(); let playing = false;
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
async function pump() {
  if (playing || !queue.length) return;
  playing = true; pauseMic(); say(T.hearing);
  while (queue.length) {
    const a = queue.shift();
    if (a.text) await VOZES.local(a.text, a.lang, a.rate); else await new Promise((ok) => { player.onended = player.onerror = ok; player.src = "data:audio/mp3;base64," + a.audio; player.play().catch(ok); });
  }
  playing = false; status(); setTimeout(() => { if (!playing && want) startMic(); }, 250);
}

/* microfone */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, want = false, dead = false;
function micUI() { $("mic").textContent = want ? T.micOn : T.micOff; $("mic").classList.toggle("on", want); $("mic").setAttribute("aria-pressed", want); }
function pauseMic() { const r = rec; rec = null; if (r) try { r.abort(); } catch {} }
function startMic() {
  if (rec || playing || !want || over) return;
  const r = rec = new SR(), t0 = Date.now(); let on = false;
  r.lang = lang; r.interimResults = true; r.continuous = !/Android/i.test(navigator.userAgent);
  const flag = (v) => { if (v !== on) { on = v; tx({ t: "parcial", on }); } };
  r.onresult = (e) => { if (rec !== r) return; for (let i = e.resultIndex; i < e.results.length; i++) { const q = e.results[i]; if (q.isFinal) { flag(false); speak(q[0].transcript); } else flag(true); } };
  r.onerror = (e) => { if (/not-allowed|service|audio-capture/.test(e.error)) { want = false; dead = true; rec = null; micUI(); say(T.denied); } };
  r.onend = () => { flag(false); if (rec !== r) return; rec = null; setTimeout(startMic, Date.now() - t0 < 700 ? 1500 : 200); };
  try { r.start(); } catch { rec = null; }
}
$("mic").onclick = () => {
  if (!SR) return say(T.noMic);
  want = !want; dead = false; micUI(); want ? (startMic(), status()) : pauseMic();
};
function speak(t) { t = t.trim(); if (t) tx({ t: "fala", text: t.slice(0, 500) }); }

/* sala */
let ws = null, online = null, over = false, tries = 0, t0 = 0, mates = false, gid = read(sessionStorage, "gid", "") || rnd(); write(sessionStorage, "gid", gid);
const role = guest ? "convidado" : "dono", mate = guest ? "dono" : "convidado", log = [];
const tx = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
function status() { if (over) return; const o = online?.[mate]; say(o && dead && !playing ? T.denied : playing ? T.hearing : o ? T.live : mates ? T.left : guest ? T.waitHost : T.wait); $("share").hidden = guest || o; }
function connect() {
  const w = ws = new WebSocket(`${location.origin.replace(/^http/, "ws")}/ws/${id}?${guest ? "g=" + gid : "k=" + key}`);
  w.onopen = () => { tries = 0; tx({ t: "idioma", lang }); };
  w.onmessage = (e) => { const m = JSON.parse(e.data);
    if (m.t === "recusa") return finish(T[m.m === "ocupada" ? "busy" : "gone"]);
    if (m.t === "fim") return finish(T.over);
    if (m.t === "sala") { online = m.online; if (online[mate]) { mates = true; t0 ||= Date.now(); } status(); }
    if (m.t === "falando" && !playing) m.on ? say(T.talking) : status();
    if (m.t === "aviso") say(T[m.m] || m.m);
    if (m.t === "fala") bubble(m);
    if (m.t === "voz") { const f = log.find((x) => x.key === m.id), v = m.local ? { text: f?.out, lang: f?.to, rate: cfg.rate } : { audio: m.audio }; if (m.local && !f) return; voices.set(m.id, v); if (voices.size > 30) voices.delete(voices.keys().next().value); const b = document.querySelector(`[data-v="${m.id}"]`); if (b) b.hidden = false; queue.push(v); pump(); }
  };
  w.onclose = (e) => { if (over || ws !== w) return; if (e.reason === "outra janela") return finish(T.over); if (++tries > 8) return finish(T.over); say(T.again); setTimeout(connect, Math.min(8000, 700 * tries)); };
}
function bubble(m) {
  const a = document.createElement("article"), p = document.createElement("p"), s = document.createElement("small"), mine = m.by === role;
  a.className = mine ? "me" : "th"; p.dir = s.dir = "auto"; p.textContent = mine ? m.src : m.out; s.textContent = mine ? m.out : m.src; a.append(p); if (m.src !== m.out) a.append(s);
  if (!mine) { const b = document.createElement("button"); b.textContent = T.listen; b.hidden = true; b.dataset.v = m.id; b.onclick = () => { const v = voices.get(m.id); if (v) { queue.push(v); pump(); } }; a.append(b); }
  $("log").append(a); $("log").scrollTop = 1e9; if (!playing) status();
  log.push({ key: m.id, id: log.length + 1, by: mine ? "me" : "them", from: m.from, to: m.to, src: m.src, out: m.out });
  if (!guest && !cfg.nohist) { const h = read(localStorage, "trad.hist", []), o = h.find((x) => x.id === id); write(localStorage, "trad.hist", [{ id, at: o?.at || Date.now(), mode: "tel", items: log.slice(-200) }, ...h.filter((x) => x !== o)].slice(0, 40)); }
}
function finish(t) { over = true; want = false; pauseMic(); queue.length = 0; player.pause(); VOZES.stop(); try { ws?.close(); } catch {} micUI(); say(t); $("share").hidden = true; $("f").hidden = true; $("mic").disabled = true; $("end").textContent = T.back; }
function enter() {
  $("lobby").hidden = true; $("room").hidden = false; history.pushState({ room: 1 }, ""); player.src = SILENT; player.play().catch(() => {}); // libera o som no iPhone
  if (!guest) { const u = `${location.origin}/ligar#${id}`; $("link").value = u; $("wa").href = "https://wa.me/?text=" + encodeURIComponent(T.wa + u); }
  if (SR) { want = true; startMic(); } micUI(); status(); if (!SR) say(T.noMic); connect(); navigator.wakeLock?.request("screen").catch(() => {});
}
$("start").onclick = async () => {
  $("le").textContent = "";
  if (guest || key) return enter();
  if (!pw || pw.startsWith("c-")) return void ($("le").textContent = T.login);
  $("start").disabled = true; $("start").textContent = T.starting;
  try {
    const r = await fetch("/api/sala", { method: "POST", headers: { "x-senha": pw, "content-type": "application/json" }, body: JSON.stringify({ me: lang, them: $("other").value, pick: cfg.leo, rate: cfg.rate }) }), d = await r.json();
    if (!r.ok) throw Error(d.error);
    id = d.id; key = d.key; write(sessionStorage, "sala." + id, key); history.replaceState(null, "", "#" + id); enter();
  } catch (e) { $("le").textContent = e.message; }
  $("start").disabled = false; $("start").textContent = T.start;
};
$("f").onsubmit = (e) => { e.preventDefault(); speak($("txt").value); $("txt").value = ""; };
$("copy").onclick = async () => { try { await navigator.clipboard.writeText($("link").value); $("copy").textContent = T.copied; } catch { $("link").select(); } };
const exit = () => guest ? location.reload() : location.replace("/");
$("end").onclick = () => { if (over) return exit(); tx({ t: "sair" }); finish(T.over); };
$("back").onclick = () => (over ? exit() : $("ask").showModal());
$("stay").onclick = () => $("ask").close();
$("go").onclick = () => { if (!guest) tx({ t: "sair" }); finish(T.over); $("ask").close(); setTimeout(exit, 150); };
// Puxar a tela (iPhone) ou o botão voltar (Android) durante a ligação pergunta antes de sair
addEventListener("popstate", () => { if ($("room").hidden) return; if (over) return exit(); history.pushState({ room: 1 }, ""); if (!$("ask").open) $("ask").showModal(); });
$("mine").onchange = () => { lang = $("mine").value; words(); };
setInterval(() => { if (t0 && !over) { const s = Math.floor((Date.now() - t0) / 1000); $("clock").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; } }, 1000);
addEventListener("hashchange", () => location.reload());
opts($("mine"), lang); lang = $("mine").value; opts($("other"), cfg.them || "en-US"); $("otherBox").hidden = guest; words();
if (!guest && !pw) $("le").textContent = T.login;
}
