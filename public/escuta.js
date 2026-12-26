// Captação: grava com redução de ruído e de eco, corta nas pausas e entrega trechos em WAV de 16 kHz.
window.ESCUTA = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  function wav(chunks, rate) {
    const len = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(len); let o = 0, peak = 0;
    for (const c of chunks) { all.set(c, o); o += c.length; }
    const k = rate / 16000, n = Math.floor(len / k), out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < b; j++) s += all[j]; out[i] = s / (b - a); peak = Math.max(peak, Math.abs(out[i])); }
    const g = Math.min(10, 0.9 / (peak || 1)), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (p, t) => [...t].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, out[i] * g)) * 32767, true); // voz baixa é reforçada
    const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  }
  // Decide o que é fala e onde cortar. Recebe blocos de som e chama onSeg a cada trecho.
  function cutter(rate, onSeg, onLevel) {
    let floor = 0.003, pre = [], preT = 0, seg = null, t = 0, voiced = 0, quiet = 0;
    const cut = () => { const s = seg, ok = voiced >= 0.2; seg = null; if (s && ok) onSeg(wav(s, rate)); };
    return {
      add(c) {
        const d = c.length / rate; let e = 0; for (const v of c) e += v * v; const rms = Math.sqrt(e / c.length);
        floor = rms < floor ? floor * 0.7 + rms * 0.3 : Math.min(0.02, floor * 1.003); floor = Math.max(floor, 0.0004);
        const talk = rms > Math.max(0.0035, floor * 2.8); onLevel?.(Math.min(1, rms * 9));
        if (!seg) { pre.push(c); preT += d; while (preT > 0.5) preT -= pre.shift().length / rate; if (!talk) return; seg = pre; t = preT; pre = []; preT = 0; voiced = d; quiet = 0; return; }
        seg.push(c); t += d; if (talk) { voiced += d; quiet = 0; } else quiet += d;
        if (quiet >= 0.9 || (t >= 20 && quiet >= 0.15) || t >= 27) cut();
      },
      flush: cut,
    };
  }
  async function start({ onSeg, onLevel, onLost }) {
    const ctx = new AC(); ctx.resume?.(); // criado dentro do toque, como o iPhone exige
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { ctx.close(); throw e; }
    const k = cutter(ctx.sampleRate, onSeg, onLevel), src = ctx.createMediaStreamSource(stream); let node, on = true;
    if (ctx.audioWorklet) { await ctx.audioWorklet.addModule("/grava.js"); node = new AudioWorkletNode(ctx, "grava"); node.port.onmessage = (e) => on && k.add(e.data); }
    else { node = ctx.createScriptProcessor(2048, 1, 1); node.onaudioprocess = (e) => on && k.add(e.inputBuffer.getChannelData(0).slice()); }
    const mute = ctx.createGain(); mute.gain.value = 0; src.connect(node); node.connect(mute); mute.connect(ctx.destination);
    await ctx.resume?.();
    stream.getTracks()[0].onended = () => on && onLost?.();
    return { stop() { if (!on) return; on = false; k.flush(); for (const x of stream.getTracks()) x.stop(); src.disconnect(); ctx.close().catch(() => {}); onLevel?.(0); } };
  }
  return { ok: !!(AC && navigator.mediaDevices?.getUserMedia), start, cutter };
})();
