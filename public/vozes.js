// Lista de vozes e voz do próprio aparelho, usadas na Conversa.
window.VOZES = (() => {
  const F = "Achernar Aoede Autonoe Callirrhoe Despina Erinome Gacrux Kore Laomedeia Leda Pulcherrima Sulafat Vindemiatrix Zephyr".split(" ");
  const M = "Achird Algenib Algieba Alnilam Charon Enceladus Fenrir Iapetus Orus Puck Rasalgethi Sadachbia Sadaltager Schedar Umbriel Zubenelgenubi".split(" ");
  const list = [
    ["auto", "Leandro, automática", "Cada idioma com a sua voz", "eleven"], ["pt", "Leandro, português", "Voz clonada, em todos os idiomas", "eleven"], ["en", "Leandro, inglês", "Voz criada para o inglês", "eleven"],
    ["e:joelma", "Joelma", "Feminina, Brasil, calorosa", "eleven"], ["e:ju", "Ju", "Feminina, Brasil, calma", "eleven"], ["e:leonor", "Leonor", "Feminina, Portugal, elegante", "eleven"], ["e:cristina", "Cristina", "Feminina, Estados Unidos, simpática", "eleven"],
    ["e:theo", "Theo", "Masculina, Brasil, jovem", "eleven"], ["e:arthur", "Arthur", "Masculina, Brasil, natural", "eleven"], ["e:tiago", "Tiago", "Masculina, Portugal, grave", "eleven"], ["e:ethan", "Ethan", "Masculina, Estados Unidos, calma", "eleven"],
    ["aparelho", "Voz do aparelho", "Grátis e sem limite. No Chrome do computador, é do Google", "aparelho"],
    ...F.map((n) => ["g:" + n, n, "Feminina", "google"]), ...M.map((n) => ["g:" + n, n, "Masculina", "google"]),
  ];
  const S = window.speechSynthesis; S?.getVoices();
  // Fala com a voz instalada no aparelho; devolve falso se não houver voz nesse idioma
  function local(text, lang, rate) {
    const n = (v) => v.lang.replace("_", "-").toLowerCase(), c = lang.toLowerCase(), g = (v) => /google/i.test(v.name), vs = S?.getVoices() || [];
    const ex = vs.filter((v) => n(v) === c), b = (x) => ({ no: "nb", tl: "fil" })[x.split("-")[0]] || x.split("-")[0], any = vs.filter((v) => b(n(v)) === b(c)), v = ex.find(g) || ex[0] || any.find(g) || any[0];
    if (!v) return Promise.resolve(false);
    return new Promise((ok) => { const u = local.u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = rate || 1; u.onend = u.onerror = () => ok(true); setTimeout(() => ok(true), 4000 + text.length * 170); S.speak(u); });
  }
  const unlock = () => { try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; S.speak(u); } catch {} };
  addEventListener("pointerdown", unlock, { once: true });
  // Sem zoom: o iPhone ignora o viewport, então o gesto também é barrado
  for (const e of ["gesturestart", "gesturechange"]) document.addEventListener(e, (x) => x.preventDefault(), { passive: false });
  return { list, local, stop: () => S?.cancel() };
})();
