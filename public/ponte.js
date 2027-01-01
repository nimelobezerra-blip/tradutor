// Liga a tela ao servidor: tradução e voz do dublador.
window.PONTE = (() => {
  const cfg = () => { try { return JSON.parse(localStorage.lig || "{}"); } catch { return {}; } };
  // Link de convite: guarda o código e o tira do endereço
  const inv = location.hash.match(/^#convite=(c-[0-9a-f]{32})$/)?.[1];
  if (inv) { if (!cfg().pw || cfg().pw.startsWith("c-")) try { localStorage.lig = JSON.stringify({ ...cfg(), pw: inv }); } catch {} history.replaceState(null, "", "/" + location.search); }
  const cache = new Map();
  const player = new Audio(); let done = null, asking = null, list = null;
  // O iPhone só toca áudio depois de um toque na tela
  addEventListener("pointerdown", () => { player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; player.play().catch(() => {}); }, { once: true });
  function ask(msg) {
    return asking ||= new Promise((ok) => {
      const d = document.createElement("dialog"); d.style.height = "fit-content";
      d.innerHTML = '<form method="dialog" style="display:grid;gap:12px;padding:22px"><h2 style="margin:0">Senha do app</h2><p style="margin:0"></p><input type="password" autocomplete="current-password" aria-label="Senha do app" required style="background:var(--soft);padding:0 14px"><button style="background:var(--live);color:#191521">Entrar</button></form>';
      d.querySelector("p").textContent = msg; document.body.append(d);
      d.onclose = () => { const pw = d.querySelector("input").value; if (pw) try { localStorage.lig = JSON.stringify({ ...cfg(), pw }); } catch {} d.remove(); asking = null; ok(!!pw); };
      d.showModal();
    });
  }
  async function api(path, body) {
    for (;;) {
      if (!cfg().pw && (await fetch("/api/voices").then((r) => r.json()).then((d) => !d.setup, () => true)) && !(await ask("A mesma que você gravou no Cloudflare."))) throw Object.assign(Error("Falta a senha."), { code: "not_granted" });
      const r = await fetch("/api/" + path, { method: body ? "POST" : "GET", headers: { "x-senha": cfg().pw || "", "content-type": "application/json" }, body: body && JSON.stringify(body) });
      if (r.ok && /octet-stream/.test(r.headers.get("content-type"))) return r.arrayBuffer();
      const d = await r.json().catch(() => ({ error: "Sem resposta do servidor." }));
      if (r.ok) return d;
      if (r.status === 401) { if (await ask("Senha errada. Tente de novo.")) continue; }
      if (d.setup) { // site ainda sem configuração: avisa na tela inicial
        let w = document.getElementById("setup"); if (!w) { w = document.createElement("p"); w.id = "setup"; w.setAttribute("role", "alert"); document.querySelector("#home .now").before(w); }
        w.textContent = d.error + " Em Settings, Variables and Secrets. Depois recarregue esta página.";
      }
      throw Object.assign(Error(d.error), { status: r.status, code: r.status === 429 ? "rate_limited" : "erro" });
    }
  }
  const P = {
    note: "",
    get guest() { return !!cfg().pw?.startsWith("c-"); },
    translate: (text, from, to, ctx) => api("translate", { text, from, to, ctx }),
    listen: (audio, lang, ctx, beam) => api("ouvir", { audio, lang, ctx, beam }),
    hear: (audio, lang, file) => api("ouvir", { audio, lang, file }), // áudio compartilhado; lang "auto" identifica o idioma
    received: (id) => api("recebido/" + id),
    async shortcut() { const c = P.guest ? cfg().pw : (await api("convite")).link.split("#convite=")[1]; return location.origin + "/audio/" + c; },
    voices: () => list ||= api("voices").then((l) => { P.note = ""; if (!l[0]?.ready) list = null; return l; }, (e) => { P.note = e.message; list = null; return []; }),
    stop() { player.pause(); done?.(); },
    // Busca o áudio antes da hora; repetir o mesmo texto não gasta créditos de novo
    prep(text, voice, rate, lang, pick, fast) {
      const key = [rate, pick, lang, text].join("|"); if (cache.has(key)) return cache.get(key);
      const p = api("tts", { text, voice, rate, lang, pick, fast }).then((d) => d.audio); p.catch(() => cache.delete(key));
      cache.set(key, p); if (cache.size > 40) cache.delete(cache.keys().next().value); return p;
    },
    async speak(text, voice, rate, lang, pick, fast) {
      const audio = await P.prep(text, voice, rate, lang, pick, fast);
      P.stop();
      await new Promise((ok, fail) => { done = ok; player.onended = player.onerror = ok; player.src = "data:audio/mp3;base64," + audio; player.play().catch((e) => e.name === "AbortError" ? ok() : fail(Error(e.name === "NotAllowedError" ? "O navegador bloqueou o som. Toque em Ouvir." : "O navegador não conseguiu tocar o áudio."))); });
      done = null;
    },
  };
  async function share() {
    let link; try { link = (await api("convite")).link; } catch (e) { return alert(e.message); }
    const d = document.createElement("dialog"); d.style.height = "fit-content";
    d.innerHTML = '<div style="display:grid;gap:12px;padding:22px"><h2 style="margin:0">Convidar pessoas</h2><p style="margin:0">Quem abrir este link usa o tradutor sem senha, com a voz do próprio aparelho. O uso conta nos seus limites diários.</p><input readonly aria-label="Link de convite" style="background:var(--soft);padding:0 14px"><button data-c style="background:var(--live);color:#191521">Copiar link</button><a target="_blank" rel="noopener" style="color:inherit;font-weight:700;padding:10px;text-align:center">Enviar pelo WhatsApp</a><button data-x>Fechar</button></div>';
    const i = d.querySelector("input"), c = d.querySelector("[data-c]"); i.value = link;
    d.querySelector("a").href = "https://wa.me/?text=" + encodeURIComponent("Use o meu tradutor de voz: " + link);
    c.onclick = async () => { try { await navigator.clipboard.writeText(link); c.textContent = "Link copiado"; } catch { i.select(); c.textContent = "Selecione e copie o link"; } };
    d.querySelector("[data-x]").onclick = () => d.close(); d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  }
  if (!P.guest) { const b = document.createElement("button"); b.className = "ico on"; b.id = "shareB"; b.textContent = "Convidar"; b.onclick = share; document.querySelector(".acts").append(b); }
  else { const b = document.createElement("button"); b.className = "ico on"; b.id = "shareB"; b.textContent = "Entrar com senha"; b.onclick = async () => { if (await ask("Com a senha, você usa a voz do Leandro.")) location.reload(); }; document.querySelector(".acts").append(b); }
  addEventListener("pageshow", (e) => e.persisted && location.reload());
  return P;
})();
window.claude ||= { use: async (n) => (n === "sample" ? () => {} : null) };
