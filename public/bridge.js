// Runs first inside a game on a cabinet screen: keeps its files under /g/<slug>/, and hands real key presses to the cabinet.
(() => {
  const P = '/g/' + document.currentScript.dataset.g, D = document.currentScript.dataset, O = location.origin;
  const fix = (u) => {
    if (u instanceof URL) return u.origin === O && !u.pathname.startsWith('/g/') ? new URL(P + u.pathname + u.search, O) : u;
    if (typeof u !== 'string') return u;
    if (u.startsWith(O + '/')) u = u.slice(O.length);
    return u[0] === '/' && u[1] !== '/' && !u.startsWith('/g/') ? P + u : u;
  };
  const f = window.fetch; window.fetch = (u, o) => f.call(window, fix(u), o);
  const x = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u, ...a) { return x.call(this, m, fix(u), ...a); };
  for (const C of [HTMLMediaElement, HTMLImageElement, HTMLScriptElement, HTMLSourceElement]) { const d = Object.getOwnPropertyDescriptor(C.prototype, 'src'); Object.defineProperty(C.prototype, 'src', { ...d, set(v) { d.set.call(this, fix(v)); } }); }
  const A = window.Audio; window.Audio = function (s) { const a = new A; if (s !== undefined) a.src = s; return a; }; window.Audio.prototype = A.prototype;
  try{Object.defineProperty(navigator,'keyboard',{configurable:true,value:{lock:async()=>{},unlock(){}}})}catch{/* fixed in some browsers */}
  // Hands on the cabinet, not the page: don't let a game pause because its window lost the focus
  window.addEventListener('blur', (e) => { if (e.target === window) e.stopImmediatePropagation(); }, true); document.hasFocus = () => true;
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
  // Phones can stop a game's sound when something else starts to play. Unless the game stopped it, start it again: at once, and on the next touch
  const ctxs = new Set, media = new Set, M = HTMLMediaElement.prototype, seen = () => !document.hidden;
  const wake = window.__cabWake = () => { if (!seen()) return; for (const c of ctxs) { if (c.state === 'closed') ctxs.delete(c); else if (c.state !== 'running' && !c.__rest) c.resume().catch(() => {}); } for (const m of media) if (m.paused && !m.ended && m.currentSrc) play.call(m).catch(() => {}); else if (!m.paused) m.__tries = 0; };
  document.addEventListener('visibilitychange', () => setTimeout(wake, 200));
  const play = M.play, stop = M.pause, load = M.load;
  M.play = function () { know(this); lvl(this); if (!this.__heard) { this.__heard = 1; this.addEventListener('pause', () => { if (media.has(this) && (this.__tries = (this.__tries || 0) + 1) < 6) setTimeout(wake, 150 * this.__tries); }); this.addEventListener('ended', () => media.delete(this)); }
    const r = play.call(this); r?.then(() => { if (!this.paused) media.add(this); }, () => {}); return r; };
  M.pause = function () { media.delete(this); return stop.call(this); }; M.load = function () { media.delete(this); return load.call(this); };
  for (const n of ['AudioContext', 'webkitAudioContext']) { const C = window[n]; if (!C || C.__cab) continue;
    const K = class extends C { constructor(...a) { super(...a); ctxs.add(this); let ran = 0; this.addEventListener('statechange', () => { if (this.state === 'running') ran = 1; else if (ran && !this.__rest) setTimeout(wake, 150); }); } suspend() { this.__rest = true; return super.suspend(); } resume() { this.__rest = false; return super.resume(); } };
    K.__cab = 1; window[n] = K; }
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
  { const d = Object.getOwnPropertyDescriptor(HTMLLinkElement.prototype, 'href'); Object.defineProperty(HTMLLinkElement.prototype, 'href', { ...d, set(v) { d.set.call(this, fix(v)); } }); }
  { const W = window.Worker; window.Worker = class extends W { constructor(u, o) { super(fix(u), o); } }; }
  if (window.Worklet) { const a = Worklet.prototype.addModule; Worklet.prototype.addModule = function (u, o) { return a.call(this, fix(u), o); }; }
  if (D.live) { const W = window.WebSocket; window.WebSocket = class extends W { constructor(u, p) { u = new URL(u, 'wss://' + location.host); if (u.host === location.host) { u.protocol = 'wss:'; u.host = D.live; u.port = ''; } super(u, p || []); } }; }
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {});
  // Every game shares this address, so each keeps its saved things under its own name and stays on its own page
  { const S = Storage.prototype, k = (s, n) => s === localStorage ? D.g + ':' + n : n, g = S.getItem, t = S.setItem, r = S.removeItem, c = S.clear;
    S.getItem = function (n) { return g.call(this, k(this, n)); }; S.setItem = function (n, v) { t.call(this, k(this, n), v); }; S.removeItem = function (n) { r.call(this, k(this, n)); };
    S.clear = function () { if (this !== localStorage) return c.call(this); for (const n of Object.keys(this)) if (n.startsWith(D.g + ':')) r.call(this, n); }; }
  { const r = history.replaceState; history.replaceState = history.pushState = (s, t, u) => r.call(history, s, t, u === undefined ? u : fix(String(u))); }
  // Games that hold the mouse ask the cabinet to hold it for them
  let locked = null;
  Object.defineProperty(document, 'pointerLockElement', { get: () => locked });
  window.__cabLocked = (on) => { if (on === !!locked) return; locked = on ? want || document.body : null; document.dispatchEvent(new Event('pointerlockchange')); };
  let want = null;
  Element.prototype.requestPointerLock = function () { want = this; if (parent.__cabLock?.()) return Promise.resolve(); setTimeout(() => document.dispatchEvent(new Event('pointerlockerror'))); return Promise.reject(new Error('no lock')); };
  document.exitPointerLock = () => parent.__cabUnlock?.();
  Element.prototype.requestFullscreen = () => Promise.reject(new Error('already on a cabinet'));
  // A pretend gamepad for games that read one, so sticks and levers can move part of the way
  if ('pad' in D) { const b = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), pad = { id: 'cabinet', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: b }; window.__pad = pad; navigator.getGamepads = () => [pad]; }
  else navigator.getGamepads = () => [];
  navigator.sendBeacon = () => true;
  const c = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (i) { try { c.call(this, i); } catch { /* the cabinet's own pointer */ } };
  const typing = (t) => t?.matches?.('input:not([type=button]):not([type=checkbox]):not([type=range]),textarea,select');
  for (const n of ['keydown', 'keyup']) window.addEventListener(n, (e) => { if (e.isTrusted && !typing(e.target) && parent.__cabKey?.(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
