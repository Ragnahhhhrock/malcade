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
  navigator.sendBeacon = () => true;
  const c = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (i) { try { c.call(this, i); } catch { /* the cabinet's own pointer */ } };
  const typing = (t) => t?.matches?.('input:not([type=button]):not([type=checkbox]):not([type=range]),textarea,select');
  for (const n of ['keydown', 'keyup']) window.addEventListener(n, (e) => { if (e.isTrusted && !typing(e.target) && parent.__cabKey?.(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
