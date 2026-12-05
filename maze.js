/* بازی مارپیچ «فرار کبوتر»؛ جای بخش «یک هفته با سفیران» (امیرحسین 2026-11-30) */
(() => {
  const LEVELS = { hard: { name: 'سخت', c: 19, r: 26 } };
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const fmt = s => fa(Math.floor(s / 60)) + ':' + fa(String(Math.floor(s % 60)).padStart(2, '0'));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  const css = `
#maze-game{position:relative;background:#f2efe9;color:#1e1e1e;padding:clamp(48px,7vw,96px) 0;direction:rtl}
#maze-game .mz-wrap{max-width:1100px;margin:0 auto;padding:0 clamp(16px,4vw,40px);display:grid;gap:clamp(24px,4vw,56px);grid-template-columns:minmax(0,1fr) minmax(0,520px);align-items:center}
#maze-game .mz-tag{font-family:var(--font-ui);font-size:12px;color:#7a6c5a;display:flex;gap:8px;align-items:center}
#maze-game h2{font-family:var(--font-display);font-weight:900;font-size:clamp(2.2rem,5vw,4.2rem);line-height:1.15;margin:.5rem 0 1rem}
#maze-game p.mz-lead{font-family:var(--font-ui);font-weight:300;font-size:clamp(1rem,1.5vw,1.2rem);line-height:1.9;margin:0 0 1.4rem;max-width:32rem}
#maze-game .mz-levels{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:1rem}
#maze-game button{font-family:var(--font-ui);cursor:pointer}
#maze-game .mz-lv{border:1px solid #1e1e1e33;background:transparent;border-radius:999px;padding:8px 18px;font-size:15px;color:#1e1e1e}
#maze-game .mz-lv[aria-pressed=true]{background:#1e1e1e;color:#f2efe9;border-color:#1e1e1e}
#maze-game .mz-row{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:1.2rem}
#maze-game .mz-btn{background:#ff5c00;color:#fff;border:0;border-radius:14px;padding:12px 22px;font-size:16px;font-weight:600}
#maze-game .mz-btn.alt{background:#fff;color:#1e1e1e;border:1px solid #1e1e1e22}
#maze-game .mz-stats{display:flex;gap:10px;flex-wrap:wrap;font-family:var(--font-ui)}
#maze-game .mz-stat{background:#fff;border-radius:16px;padding:10px 16px;min-width:92px}
#maze-game .mz-stat b{display:block;font-family:var(--font-display);font-size:1.7rem;line-height:1.1}
#maze-game .mz-stat span{font-size:12px;color:#7a6c5a}
#maze-game .mz-board{position:relative;background:#fff;border-radius:22px;padding:clamp(10px,2vw,18px);box-shadow:0 10px 40px #0001;touch-action:none;user-select:none;-webkit-user-select:none}
#maze-game canvas{display:block;width:100%;height:auto;border-radius:12px;outline:0}
#maze-game .mz-win{position:absolute;inset:0;border-radius:22px;background:#f2efe9ee;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:20px}
#maze-game .mz-win.on{display:flex}
#maze-game .mz-win h3{font-family:var(--font-display);font-weight:900;font-size:clamp(1.8rem,4vw,2.6rem);margin:0}
#maze-game .mz-win p{font-family:var(--font-ui);margin:0;line-height:1.8}
#maze-game .mz-pad{display:none;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(2,56px);gap:8px;justify-content:center;margin-top:14px;direction:ltr}
#maze-game .mz-pad button{border:0;border-radius:14px;background:#1e1e1e;color:#f2efe9;font-size:22px}
#maze-game .mz-pad .u{grid-column:2;grid-row:1}#maze-game .mz-pad .l{grid-column:1;grid-row:2}#maze-game .mz-pad .d{grid-column:2;grid-row:2}#maze-game .mz-pad .r{grid-column:3;grid-row:2}
@media (hover:none),(max-width:900px){#maze-game .mz-pad{display:grid}}
@media (max-width:900px){#maze-game .mz-wrap{grid-template-columns:1fr}#maze-game .mz-board{order:2}}
#post-time-machine{display:none!important}`;

  function carve(C, R) {
    // درخت رشدی: نیمی از وقت از تازه‌ترین خانه ادامه می‌دهد (راه‌های پیچ‌درپیچ)، نیمی از خانه‌ی تصادفی (دوراهی‌های فراوان و بن‌بست‌های کوتاه)
    const w = Array.from({ length: C * R }, () => ({ n: 1, e: 1, s: 1, w: 1 }));
    const seen = new Uint8Array(C * R), act = [0]; seen[0] = 1;
    const D = [['n', 0, -1, 's'], ['e', 1, 0, 'w'], ['s', 0, 1, 'n'], ['w', -1, 0, 'e']];
    while (act.length) {
      const k = Math.random() < .5 ? act.length - 1 : (Math.random() * act.length) | 0, i = act[k];
      const x = i % C, y = (i / C) | 0;
      const opts = D.filter(([, dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < C && ny < R && !seen[ny * C + nx]; });
      if (!opts.length) { act.splice(k, 1); continue; }
      const [d, dx, dy, o] = opts[(Math.random() * opts.length) | 0], j = (y + dy) * C + x + dx;
      w[i][d] = 0; w[j][o] = 0; seen[j] = 1; act.push(j);
    }
    return w;
  }
  function makeMaze(C, R) {
    // چند مارپیچ می‌سازیم و پرپیچ‌وخم‌ترین را برمی‌داریم: مسیر درست بلند و پر از دوراهی فریبنده
    let best, bestScore = -1;
    for (let n = 0; n < 14; n++) {
      const m = carve(C, R), p = solve(m, C, R, 0, C * R - 1);
      let forks = 0;
      for (const i of p) { const o = Object.values(m[i]).filter(v => !v).length; if (o >= 3) forks++; }
      const score = p.length + forks * 3;
      if (score > bestScore) { bestScore = score; best = m; }
    }
    return best;
  }
  function solve(w, C, R, from, to) {
    const prev = new Int32Array(C * R).fill(-2), q = [from]; prev[from] = -1;
    const D = [['n', 0, -1], ['e', 1, 0], ['s', 0, 1], ['w', -1, 0]];
    for (let h = 0; h < q.length; h++) {
      const i = q[h]; if (i === to) break;
      const x = i % C, y = (i / C) | 0;
      for (const [d, dx, dy] of D) if (!w[i][d]) { const j = (y + dy) * C + x + dx; if (prev[j] === -2) { prev[j] = i; q.push(j); } }
    }
    const p = []; for (let i = to; i !== -1; i = prev[i]) p.push(i); return p.reverse();
  }

  function init() {
    if (document.getElementById('maze-game')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const sec = document.createElement('section');
    sec.id = 'maze-game'; sec.setAttribute('aria-label', 'بازی مارپیچ');
    sec.innerHTML = `<div class="mz-wrap"><div>
      <div class="mz-tag"><span>[۰۶]</span><span>✦</span><span>بازی</span></div>
      <h2>فرار کبوتر از مارپیچ</h2>
      <p class="mz-lead">کبوتر را از میان دوراهی‌ها و بن‌بست‌های مارپیچ به کتاب برسانید. هر مارپیچ تازه است و راه درست از پیش معلوم نیست؛ اگر اشتباه رفتید برگردید. با کلیدهای جهت‌دار یا کشیدن انگشت حرکت کنید.</p>
            <div class="mz-row"><button class="mz-btn" data-a="new">مارپیچ تازه</button><button class="mz-btn alt" data-a="hint">راهنما (۳)</button></div>
      <div class="mz-stats"><div class="mz-stat"><b data-s="t">۰:۰۰</b><span>زمان</span></div><div class="mz-stat"><b data-s="m">۰</b><span>گام</span></div><div class="mz-stat"><b data-s="b">—</b><span>بهترین زمان</span></div></div>
    </div>
    <div><div class="mz-board"><canvas tabindex="0" aria-label="صفحه‌ی مارپیچ؛ با کلیدهای جهت‌دار حرکت کنید"></canvas>
      <div class="mz-win"><h3>رسیدی! 🎉</h3><p data-s="w"></p><button class="mz-btn" data-a="new">یک مارپیچ دیگر</button></div></div>
      <div class="mz-pad"><button class="u" data-k="n" aria-label="بالا">▲</button><button class="l" data-k="w" aria-label="چپ">◀</button><button class="d" data-k="s" aria-label="پایین">▼</button><button class="r" data-k="e" aria-label="راست">▶</button></div>
    </div></div>`;
    const ref = document.getElementById('wind-map');
    ref ? ref.insertAdjacentElement('beforebegin', sec) : document.querySelector('main,body').appendChild(sec);

    const $ = s => sec.querySelector(s), cv = $('canvas'), ctx = cv.getContext('2d'), win = $('.mz-win');
    const S = k => $(`[data-s=${k}]`);
    const dove = new Image(); dove.src = 'img/dove.webp';
    const book = new Image(); book.src = 'img/i-book.webp';
    let lvKey = 'hard';
    let hints, M, C, R, cell, pos, goal, moves, t0, timer, hintPath, hintUntil, done, trail;


    function bestKey() { return 'mz-best-' + lvKey; }
    function showBest() { const b = +store.get(bestKey()); S('b').textContent = b ? fmt(b) : '—'; }

    function size() {
      const W = Math.min(cv.parentElement.clientWidth - 2 * parseFloat(getComputedStyle(cv.parentElement).paddingLeft || 0), 520);
      cell = Math.floor(W / C);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.style.width = cell * C + 'px'; cv.style.height = cell * R + 'px';
      cv.width = cell * C * dpr; cv.height = cell * R * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cv.style.margin = '0 auto';
    }

    function draw() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const now = performance.now();
      // رد کبوتر
      if (hintPath && now < hintUntil) {
        ctx.strokeStyle = '#ff5c00'; ctx.lineWidth = Math.max(3, cell * .22); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
        hintPath.forEach((i, n) => { const x = (i % C + .5) * cell, y = ((i / C | 0) + .5) * cell; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.stroke();
      }
      // دیوارها
      ctx.strokeStyle = '#1e1e1e'; ctx.lineWidth = Math.max(2, cell * .09); ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i < C * R; i++) {
        const x = (i % C) * cell, y = ((i / C) | 0) * cell, w = M[i];
        if (w.n) { ctx.moveTo(x, y); ctx.lineTo(x + cell, y); }
        if (w.w) { ctx.moveTo(x, y); ctx.lineTo(x, y + cell); }
        if (i % C === C - 1 && w.e) { ctx.moveTo(x + cell, y); ctx.lineTo(x + cell, y + cell); }
        if (((i / C) | 0) === R - 1 && w.s) { ctx.moveTo(x, y + cell); ctx.lineTo(x + cell, y + cell); }
      }
      ctx.stroke();
      const pad = cell * .08, put = (img, i, fallback) => {
        const x = (i % C) * cell + pad, y = ((i / C) | 0) * cell + pad, s = cell - 2 * pad;
        if (img.complete && img.naturalWidth) ctx.drawImage(img, x, y, s, s);
        else { ctx.fillStyle = fallback; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2.4, 0, 7); ctx.fill(); }
      };
      put(book, goal, '#ff5c00'); put(dove, pos, '#1e1e1e');
    }
    const loop = () => { draw(); if (hintPath && performance.now() < hintUntil) requestAnimationFrame(loop); };

    function setHintLabel() { const b = $('[data-a=hint]'); b.textContent = 'راهنما (' + fa(hints) + ')'; b.disabled = hints <= 0; b.style.opacity = hints > 0 ? 1 : .45; }
    function tick() { if (!done) S('t').textContent = fmt((performance.now() - t0) / 1000); }

    function start() {
      ({ c: C, r: R } = LEVELS[lvKey]);
      M = makeMaze(C, R); hints = 3; setHintLabel(); pos = 0; goal = C * R - 1; moves = 0; done = false; hintPath = null; trail = new Set([0]);
      t0 = performance.now(); clearInterval(timer); timer = setInterval(tick, 250);
      S('m').textContent = fa(0); S('t').textContent = fmt(0); win.classList.remove('on');
      showBest(); size(); draw();
    }

    function step(d) {
      if (done || !t0) return;
      const w = M[pos]; if (w[d]) return;
      pos += { n: -C, s: C, e: 1, w: -1 }[d]; trail.add(pos); moves++; S('m').textContent = fa(moves);
      draw();
      if (pos === goal) finish();
    }
    function finish() {
      done = true; clearInterval(timer);
      const s = (performance.now() - t0) / 1000; S('t').textContent = fmt(s);
      const b = +store.get(bestKey()); let msg = `زمان شما ${fmt(s)} و ${fa(moves)} گام.`;
      if (!b || s < b) { store.set(bestKey(), String(s)); msg += ' رکورد تازه ثبت شد!'; showBest(); }
      S('w').textContent = msg; win.classList.add('on');
    }

    // کلید جهت‌دار: به سمت صفحه‌ی نمایش (راست = راست)
    const KEYS = { ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'w', ArrowRight: 'e', w: 'n', s: 's', a: 'w', d: 'e', W: 'n', S: 's', A: 'w', D: 'e' };
    cv.addEventListener('keydown', e => { const d = KEYS[e.key]; if (d) { e.preventDefault(); step(d); } });
    sec.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) { step(k.dataset.k); cv.focus({ preventScroll: true }); } });
    // کشیدن انگشت یا ماوس روی صفحه
    let sx, sy;
    const tpt = e => ({ x: e.clientX, y: e.clientY });
    cv.addEventListener('pointerdown', e => { ({ x: sx, y: sy } = tpt(e)); cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true }); });
    cv.addEventListener('pointermove', e => {
      if (sx == null) return;
      const { x, y } = tpt(e), dx = x - sx, dy = y - sy, T = Math.max(14, cell * .55);
      if (Math.abs(dx) < T && Math.abs(dy) < T) return;
      step(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n')); sx = x; sy = y;
    });
    const up = () => { sx = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

    sec.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'new') start();
      else if (a === 'hint' && !done && hints > 0) { const p = solve(M, C, R, pos, goal); hintPath = p.slice(0, Math.max(2, Math.ceil(p.length / 5))); hints--; setHintLabel(); hintUntil = performance.now() + 4000; loop(); setTimeout(draw, 4100); }
    });
    window.addEventListener('resize', () => { size(); draw(); });
    dove.onload = book.onload = draw;
    start();
  }

  // صفحه با React ساخته می‌شود؛ بعد از بار شدن کامل و آماده بودن بخش قدیمی جایش را می‌گیریم
  let tries = 0;
  const go = () => { if (document.getElementById('wind-map') || ++tries > 40) init(); else setTimeout(go, 250); };
  if (document.readyState === 'complete') setTimeout(go, 300); else window.addEventListener('load', () => setTimeout(go, 300));
})();
