// ویدیوی اول صفحه (بیرون از React): همان لحظه‌ی بار شدن صفحه اجرا می‌شود، بدون انتظار برای React
document.documentElement.classList.add('js');
// سر صفحه‌ی «پنجره»: صفحه‌ی شروع، ویدیو که با اسکرول جلو می‌رود، قابی که بزرگ می‌شود و کج شدن با موس
(() => {
  const pre = document.querySelector('.sf-preload');
  const fl = document.querySelector('.flight');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const done = () => { if (pre) { pre.classList.add('done'); pre.style.opacity = '0'; setTimeout(() => pre.remove(), 1000); } if (fl) fl.classList.add('is-in'); };
  if (!fl) { if (pre) setTimeout(done, 900); return; }

  // کلمه‌های تیتر یکی‌یکی از تاری بیرون می‌آیند
  let k = 0;
  fl.querySelectorAll('.flight__t .ln').forEach(ln => {
    ln.innerHTML = ln.textContent.split(' ').map(w => `<span class="w" style="transition-delay:${(0.25 + 0.12 * k++).toFixed(2)}s">${w}</span>`).join(' ');
  });

  const win = fl.querySelector('.flight__win'), tilt = fl.querySelector('.flight__tilt'), cv = tilt.querySelector('canvas');
  const glow = fl.querySelector('.flight__glow'), mark = fl.querySelector('.flight__mark');
  const paper = fl.querySelector('.flight__paper'), page = fl.querySelector('.flight__page');
  const ta = fl.querySelector('.flight__t--a'), tb = fl.querySelector('.flight__t--b');
  const fades = fl.querySelectorAll('.flight__side,.flight__hints');
  const ctx = cv.getContext('2d');
  const mobile = innerWidth < 901;
  const base = mobile ? fl.dataset.framesM : fl.dataset.frames, n = +fl.dataset.count;
  const frames = new Array(n);
  const src = i => `${base}${String(i + 1).padStart(3, '0')}.webp`;

  // نسخه‌ی سبک همه‌ی قاب‌ها را اسکریپت ابتدای صفحه با هم دانلود می‌کند؛ تا کامل نشده صفحه‌ی خوش‌آمد با نوار پیشرفت می‌ماند،
  // تا حرکت از بار اول بی‌پرش باشد. بعد قاب‌های باکیفیت، اول نزدیک‌ترین‌ها به جای فعلی، شش‌تا شش‌تا جایگزین می‌شوند.
  const low = window.__flightLow || { im: new Array(n), ok: n, n };
  let mx = 0, my = 0, cx = 0, cy = 0, last = -1, lastW = 0, lastH = 0, VW = 0, VH = 0, want = 0;
  const loadSharp = () => {
    const left = new Set(frames.keys());
    let busy = 0;
    const next = () => {
      while (busy < 6 && left.size) {
        let i = -1, best = 1e9;
        for (const j of left) { const d = Math.abs(j - want); if (d < best) { best = d; i = j; } }
        left.delete(i); busy++;
        const im = new Image(); im.decoding = 'async';
        const end = ok => { if (ok) { frames[i] = im; if (i === last) last = -1; } busy--; next(); };
        im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(() => end(true), () => end(true));
        im.onerror = () => end(false);
        im.src = src(i);
      }
    };
    next();
  };
  const bar = pre && document.createElement('i');
  if (bar) {
    bar.style.cssText = 'position:absolute;left:50%;bottom:22vh;width:min(180px,40vw);height:2px;margin-left:min(-90px,-20vw);background:rgba(215,194,158,.18);overflow:hidden';
    bar.innerHTML = '<b style="display:block;height:100%;width:0;background:#d7c29e;transition:width .25s"></b>';
    pre.appendChild(bar);
  }
  const t0 = performance.now();
  let started = false;
  const start = () => {
    if (started) return; started = true;
    fl.classList.add('is-live'); draw(true);
    setTimeout(done, Math.max(0, 900 - (performance.now() - t0)));
    loadSharp();
  };
  low.cb = () => {
    if (bar) bar.firstChild.style.width = `${Math.round(100 * low.ok / low.n)}%`;
    if (low.ok >= low.n) start();
  };
  const pick = i => frames[i] || low.im[i];
  const nearest = i => { for (let d = 0; d < n; d++) { if (pick(i - d)) return pick(i - d); if (pick(i + d)) return pick(i + d); } return null; };
  if (fine && !calm) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  function draw(force) {
    const r = fl.getBoundingClientRect();
    // وقتی گوشی زوم شده، اندازه‌ی صفحه‌ی بی‌زوم را نگه می‌داریم و جابه‌جایی داخل زوم را هم اسکرول حساب می‌کنیم
    const vv = window.visualViewport, zoomed = vv && vv.scale > 1.01;
    if (!zoomed || !VW) { VW = innerWidth; VH = innerHeight; }
    const top = r.top - (zoomed ? vv.offsetTop : 0);
    const p = calm ? 0 : clamp(-top / (r.height - VH));
    // ویدیو تمام‌صفحه است و با اسکرول کمی جلوتر می‌آید
    const w = VW, h = VH;
    tilt.style.setProperty('--zoom', (1.04 + .08 * p).toFixed(4));

    // تیترها بزرگ و محو می‌شوند و به بیرون صفحه می‌روند
    const t = clamp(p / .32), s = 1 + 1.4 * t * t;
    ta.style.transform = `translate(${t * 12}vw,${-t * 10}vh) scale(${s})`; ta.style.opacity = 1 - t;
    tb.style.transform = `translate(${-t * 12}vw,${t * 10}vh) scale(${s})`; tb.style.opacity = 1 - t;
    fades.forEach(f => { f.style.opacity = fl.classList.contains('is-in') ? 1 - clamp(p / .12) : ''; });
    // دوربین وارد کتاب می‌شود: صفحه‌ی کتاب کاغذ سایت می‌شود و قاب طلایی کتاب روی صفحه می‌آید
    const pg = clamp((p - .7) / .16);
    // حروف ریز صفحه‌ها پیش از رسیدن کاغذ کمی تار می‌شوند
    cv.style.filter = `blur(${(5 * clamp((p - .6) / .16)).toFixed(2)}px)`;
    paper.style.opacity = pg.toFixed(3);
    page.style.transform = `translateY(${(1 - pg) * 40}px) scale(${1.06 - .06 * pg})`;

    // با حرکت موس تصویر کمی جابه‌جا می‌شود تا عمق داشته باشد
    cx += (mx - cx) * .06; cy += (my - cy) * .06;
    tilt.style.setProperty('--px', `${(-14 * cx).toFixed(2)}px`);
    tilt.style.setProperty('--py', `${(-10 * cy).toFixed(2)}px`);

    // قاب ویدیو
    const idx = Math.round(clamp(p / .92) * (n - 1));
    const d = Math.min(devicePixelRatio || 1, 2);
    const W = Math.round(w * d), H = Math.round(h * d);
    if (W !== lastW || H !== lastH) { cv.width = W; cv.height = H; lastW = W; lastH = H; force = true; }
    want = idx;
    if (idx !== last || force) {
      const im = pick(idx) || nearest(idx);
      if (im) {
        const ir = im.naturalWidth / im.naturalHeight, cr = W / H;
        let dw = W, dh = H;
        if (ir > cr) dw = H * ir; else dh = W / ir;
        ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
        const dim = .5 * clamp((p - .76) / .16);
        if (dim > 0) { ctx.fillStyle = `rgba(10,10,10,${dim})`; ctx.fillRect(0, 0, W, H); }
        last = pick(idx) ? idx : -1;
      }
    }
  }
  let vis = true;
  new IntersectionObserver(([en]) => { vis = en.isIntersecting; }).observe(fl);
  const loop = () => { if (vis) draw(false);  requestAnimationFrame(loop); };
  loop();
  addEventListener('resize', () => draw(true));
  low.cb();
  // اینترنت خیلی کند: بیشتر از این منتظر نمی‌مانیم
  setTimeout(start, Math.max(0, 9000 - performance.now()));
})();
