// Liga a tela ao servidor: tradução, catálogo e voz do Google.
window.PONTE = (() => {
  const cfg = () => { try { return JSON.parse(localStorage.lig || "{}"); } catch { return {}; } };
  // Link de convite: guarda o código e o tira do endereço
  const inv = location.hash.match(/^#convite=(c-[0-9a-f]{32})$/)?.[1];
  if (inv) { if (!cfg().pw || cfg().pw.startsWith("c-")) try { localStorage.lig = JSON.stringify({ ...cfg(), pw: inv }); } catch {} history.replaceState(null, "", "/"); }
  const player = new Audio(); let done = null, asking = null, list = null;
  const alias = { "zh-CN": "cmn-CN", "ar-SA": "ar-XA", "bn-BD": "bn-IN", "es-MX": "es-US" };
  // O iPhone só toca áudio depois de um toque na tela
  addEventListener("pointerdown", () => { player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; player.play().catch(() => {}); }, { once: true });
  function ask(msg) {
    return asking ||= new Promise((ok) => {
      const d = document.createElement("dialog"); d.style.height = "auto";
      d.innerHTML = '<form method="dialog" style="display:grid;gap:12px;padding:22px"><h2 style="margin:0">Senha do app</h2><p style="margin:0"></p><input type="password" autocomplete="current-password" aria-label="Senha do app" required style="background:var(--soft);padding:0 14px"><button style="background:var(--live);color:#191521">Entrar</button></form>';
      d.querySelector("p").textContent = msg; document.body.append(d);
      d.onclose = () => { const pw = d.querySelector("input").value; if (pw) try { localStorage.lig = JSON.stringify({ ...cfg(), pw }); } catch {} d.remove(); asking = null; ok(!!pw); };
      d.showModal();
    });
  }
  async function api(path, body) {
    for (;;) {
      if (!cfg().pw && !(await ask("A mesma que você gravou no Cloudflare."))) throw Object.assign(Error("Falta a senha."), { code: "not_granted" });
      const r = await fetch("/api/" + path, { method: body ? "POST" : "GET", headers: { "x-senha": cfg().pw, "content-type": "application/json" }, body: body && JSON.stringify(body) });
      const d = await r.json().catch(() => ({ error: "Sem resposta do servidor." }));
      if (r.ok) return d;
      if (r.status === 401) { if (await ask("Senha errada. Tente de novo.")) continue; }
      throw Object.assign(Error(d.error), { code: r.status === 429 ? "rate_limited" : "erro" });
    }
  }
  const P = {
    note: "",
    get guest() { return !!cfg().pw?.startsWith("c-"); },
    gcode: (c) => alias[c] || c,
    translate: (text, from, to, ctx) => api("translate", { text, from, to, ctx }),
    voices: () => list ||= api("voices").then((l) => { P.note = ""; return l.map((v) => { if (v.name === "leo") return { ...v, type: "", short: "Leandro" }; const m = v.name.match(/^[a-z]{2,3}-[A-Z]{2}-(.+)-([^-]+)$/); return { ...v, type: (m?.[1] || "").replace("Chirp3-HD", "Chirp 3 HD"), short: m?.[2] || v.name }; }).sort((a, b) => !!b.langs - !!a.langs || /Chirp 3/.test(b.type) - /Chirp 3/.test(a.type) || a.type.localeCompare(b.type) || a.short.localeCompare(b.short)); }, (e) => { P.note = e.message; list = null; return []; }),
    stop() { player.pause(); done?.(); },
    async speak(text, voice, rate) {
      const { audio } = await api("tts", { text, voice, rate });
      P.stop();
      await new Promise((ok) => { done = ok; player.onended = player.onerror = ok; player.src = "data:audio/mp3;base64," + audio; player.play().catch(ok); });
      done = null;
    },
  };
  async function share() {
    let link; try { link = (await api("convite")).link; } catch (e) { return alert(e.message); }
    const d = document.createElement("dialog"); d.style.height = "auto";
    d.innerHTML = '<div style="display:grid;gap:12px;padding:22px"><h2 style="margin:0">Convidar pessoas</h2><p style="margin:0">Quem abrir este link usa o tradutor sem senha. O uso conta nos seus limites diários, e a voz do Leandro não aparece para convidados.</p><input readonly aria-label="Link de convite" style="background:var(--soft);padding:0 14px"><button data-c style="background:var(--live);color:#191521">Copiar link</button><a target="_blank" rel="noopener" style="color:inherit;font-weight:700;padding:10px;text-align:center">Enviar pelo WhatsApp</a><button data-x>Fechar</button></div>';
    const i = d.querySelector("input"), c = d.querySelector("[data-c]"); i.value = link;
    d.querySelector("a").href = "https://wa.me/?text=" + encodeURIComponent("Use o meu tradutor de voz: " + link);
    c.onclick = async () => { try { await navigator.clipboard.writeText(link); c.textContent = "Link copiado"; } catch { i.select(); c.textContent = "Selecione e copie o link"; } };
    d.querySelector("[data-x]").onclick = () => d.close(); d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  }
  if (!P.guest) { const b = document.createElement("button"); b.className = "ico on"; b.id = "shareB"; b.textContent = "Convidar"; b.onclick = share; document.querySelector(".acts").append(b); }
  addEventListener("pageshow", (e) => e.persisted && location.reload());
  return P;
})();
window.claude ||= { use: async (n) => (n === "sample" ? () => {} : null) };
