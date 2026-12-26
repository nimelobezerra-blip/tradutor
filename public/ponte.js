// Liga a tela ao servidor: tradução, catálogo e voz do Google.
window.PONTE = (() => {
  const cfg = () => { try { return JSON.parse(localStorage.lig || "{}"); } catch { return {}; } };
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
    gcode: (c) => alias[c] || c,
    translate: (text, from, to, ctx) => api("translate", { text, from, to, ctx }),
    voices: () => list ||= api("voices").then((l) => { P.note = ""; return l.map((v) => { const m = v.name.match(/^[a-z]{2,3}-[A-Z]{2}-(.+)-([^-]+)$/); return { ...v, type: (m?.[1] || "").replace("Chirp3-HD", "Chirp 3 HD"), short: m?.[2] || v.name }; }).sort((a, b) => /Chirp 3/.test(b.type) - /Chirp 3/.test(a.type) || a.type.localeCompare(b.type) || a.short.localeCompare(b.short)); }, (e) => { P.note = e.message; list = null; return []; }),
    stop() { player.pause(); done?.(); },
    async speak(text, voice, rate) {
      const { audio } = await api("tts", { text, voice, rate });
      P.stop();
      await new Promise((ok) => { done = ok; player.onended = player.onerror = ok; player.src = "data:audio/mp3;base64," + audio; player.play().catch(ok); });
      done = null;
    },
  };
  addEventListener("pageshow", (e) => e.persisted && location.reload());
  return P;
})();
window.claude ||= { use: async (n) => (n === "sample" ? () => {} : null) };
