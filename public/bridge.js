// Runs first inside a game on a cabinet screen: keeps its files under /g/<slug>/, and hands real key presses to the cabinet.
(() => {
  const P = '/g/' + document.currentScript.dataset.g, fix = (u) => typeof u === 'string' && u[0] === '/' && u[1] !== '/' && !u.startsWith('/g/') ? P + u : u;
  const f = window.fetch; window.fetch = (u, o) => f.call(window, fix(u), o);
  const x = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u, ...a) { return x.call(this, m, fix(u), ...a); };
  for (const C of [HTMLMediaElement, HTMLImageElement, HTMLScriptElement, HTMLSourceElement]) { const d = Object.getOwnPropertyDescriptor(C.prototype, 'src'); Object.defineProperty(C.prototype, 'src', { ...d, set(v) { d.set.call(this, fix(v)); } }); }
  const A = window.Audio; window.Audio = function (s) { const a = new A; if (s !== undefined) a.src = s; return a; }; window.Audio.prototype = A.prototype;
  // The cabinet has its own controls, so games lay out as they do for a mouse and keyboard, with no on-screen buttons
  try { Object.defineProperty(navigator, 'maxTouchPoints', { value: 0 }); delete window.ontouchstart; delete Window.prototype.ontouchstart; } catch { /* keep the touch layout */ }
  const mm = window.matchMedia; window.matchMedia = (q) => mm.call(window, q.replace(/\((?:any-)?pointer:\s*coarse\)|\((?:any-)?hover:\s*none\)/g, '(max-width:0px)').replace(/\((?:any-)?pointer:\s*fine\)|\((?:any-)?hover:\s*hover\)/g, '(min-width:0px)'));
  // The cabinet's volume slider: scales everything the game plays, on top of the game's own levels
  let vol = 1;
  const outs = new Set, els = new Set, own = new WeakMap, wired = new WeakSet, V = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume'), U = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted');
  const lvl = (m) => { if (wired.has(m)) return; const o = own.get(m); els.add(m); V.set.call(m, o.v * vol); U.set.call(m, o.m || vol === 0); };
  const know = (m) => { if (!own.has(m)) own.set(m, { v: V.get.call(m), m: U.get.call(m) }); return own.get(m); };
  Object.defineProperty(HTMLMediaElement.prototype, 'volume', { ...V, get() { return know(this).v; }, set(v) { if (!(v >= 0 && v <= 1)) { V.set.call(this, v); return; } know(this).v = v; if (wired.has(this)) V.set.call(this, v); else lvl(this); } });
  Object.defineProperty(HTMLMediaElement.prototype, 'muted', { ...U, get() { return know(this).m; }, set(m) { know(this).m = !!m; if (wired.has(this)) U.set.call(this, !!m); else lvl(this); } });
  const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { know(this); lvl(this); return play.call(this); };
  addEventListener('play', (e) => { if (e.target instanceof HTMLMediaElement) { know(e.target); lvl(e.target); } }, true);
  if (window.AudioNode) {
    const mix = new WeakMap, con = AudioNode.prototype.connect, dis = AudioNode.prototype.disconnect;
    const to = (d) => { if (!(d instanceof AudioDestinationNode) || d.context instanceof OfflineAudioContext) return d; let g = mix.get(d); if (!g) { g = d.context.createGain(); g.gain.value = vol; con.call(g, d); mix.set(d, g); outs.add(g); } return g; };
    AudioNode.prototype.connect = function (d, ...a) { const r = con.call(this, to(d), ...a); return d instanceof AudioDestinationNode ? d : r; };
    AudioNode.prototype.disconnect = function (d, ...a) { return d === undefined ? dis.call(this) : dis.call(this, to(d), ...a); };
    const src = AudioContext.prototype.createMediaElementSource; AudioContext.prototype.createMediaElementSource = function (m) { const o = know(m); wired.add(m); els.delete(m); V.set.call(m, o.v); U.set.call(m, o.m); return src.call(this, m); };
  }
  window.__cabVol = (v) => { vol = v; for (const g of outs) { if (g.context.state === 'closed') outs.delete(g); else g.gain.setTargetAtTime(v, g.context.currentTime, .015); } for (const m of els) lvl(m); };
  vol = parent.__cabLevel ?? 1;
  navigator.sendBeacon = () => true;
  const c = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (i) { try { c.call(this, i); } catch { /* the cabinet's own pointer */ } };
  const typing = (t) => t?.matches?.('input:not([type=button]):not([type=checkbox]):not([type=range]),textarea,select');
  for (const n of ['keydown', 'keyup']) window.addEventListener(n, (e) => { if (e.isTrusted && !typing(e.target) && parent.__cabKey?.(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
