// صفحه‌ی اول سفیران (قالب Updraft): ظاهر شدن بخش‌ها، بیانیه‌ی روشن‌شونده، نوار پیشرفت و سر صفحه‌ی ویدیو
document.documentElement.classList.add('js');
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // ظاهر شدن تیترها، متن‌ها و نمودارها هنگام رسیدن به آن‌ها (کلاس‌های خود قالب)
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.setAttribute('data-revealed', ''); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-reveal],[data-blur],[data-split],[data-chart],[data-draw]').forEach(el => io.observe(el));

  // نوار نارنجی پیشرفت بالای صفحه
  const bar = document.querySelector('.origin-left.bg-ember');
  // بیانیه: کلمه‌ها با پایین آمدن صفحه روشن می‌شوند و ماژیک زرد روی بخش‌های مهم کشیده می‌شود
  const words = $$('#manifesto .wall-word'), marks = $$('#manifesto .marker');
  const para = words[0] && words[0].closest('p');
  const onScroll = () => {
    const H = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${clamp(scrollY / H)})`;
    if (para) {
      const r = para.getBoundingClientRect();
      const p = clamp((innerHeight * .8 - r.top) / (r.height + innerHeight * .3));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.setAttribute('data-lit', i < n));
      marks.forEach(m => m.setAttribute('data-on', +m.dataset.marker < n));
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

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
  const paper = fl.querySelector('.flight__paper'), page = fl.querySelector('.flight__page'), book = document.querySelector('.book');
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
  setTimeout(start, 9000);
})();

// «مسیر همراهی»: چهار قدم به شکل چهار کارت جدا، همه با هم دیده می‌شوند (امیرحسین 2026-11-30)
(() => {
  const go = { 'ثبت‌نام': ['signup.html', 'رفتن به فرم ثبت‌نام'], 'هماهنگی': ['contact.html', 'راه‌های تماس با ما'],
    'جلسه': ['meeting.html', 'درخواست جلسه با دکتر فروغی'], 'ادامه و همراهی': ['contact.html', 'اینستاگرام، یوتیوب و تماس'] };
  const wire = () => {
    document.querySelectorAll('#hunch-to-hit ol>li').forEach(li => {
      if (li.querySelector('.hunch-go')) return;
      const t = (li.querySelector('h3') || {}).textContent?.trim();
      const g = go[t]; if (!g) return;
      const a = document.createElement('a'); a.className = 'hunch-go'; a.href = g[0]; a.setAttribute('aria-label', g[1]);
      const more = document.createElement('span'); more.className = 'hunch-more'; more.textContent = g[1] + ' ←';
      li.querySelector('h3').parentElement.appendChild(more); li.appendChild(a);
    });
  };
  wire(); addEventListener('load', wire); setTimeout(wire, 1500);
})();

// چیدمان دقیقاً مثل قالب مرجع (چپ‌به‌راست) می‌ماند؛ فقط نوشته‌های فارسی راست‌به‌چپ می‌شوند
(() => {
  const FA = /[؀-ۿ]/;
  const TAGS = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,label,button,a,span,strong,em,small,div';
  const fix = root => {
    root.querySelectorAll(TAGS).forEach(el => {
      if (el.hasAttribute('dir') || el.closest('.flight')) return;
      if (!FA.test(el.textContent)) return;
      const d = getComputedStyle(el).display;
      if (/flex|grid|table/.test(d)) return;
      // فقط جایی که خودش متن دارد یا فقط بچه‌های درون‌خطی دارد
      const kids = [...el.children];
      if (kids.some(k => /flex|grid|table/.test(getComputedStyle(k).display))) return;
      if (el.tagName === 'DIV' && !Array.from(el.childNodes).some(n => n.nodeType === 3 && FA.test(n.textContent))) return;
      el.setAttribute('dir', 'rtl');
    });
  };
  let t;
  const run = () => { clearTimeout(t); t = setTimeout(() => fix(document.body), 120); };
  addEventListener('load', run); run();
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true, characterData: true });
})();

// عنوان صفحه برای گوگل همان عنوان سفیران بماند
(() => {
  const want = 'دکتر جواد فروغی | مؤسسه سفیران';
  const keep = () => { if (document.title !== want) document.title = want; };
  keep(); new MutationObserver(keep).observe(document.head, { childList: true, subtree: true, characterData: true });
})();

// لینک‌های داخلی قالب (نمونه‌کار، مقاله، صفحه‌ها) به صفحه‌های واقعی سفیران می‌روند
(() => {
  const PROJ = { takvir: 'videos.html', amanarrasul: 'videos.html', hamd: 'videos.html', nostalgia: 'podcast.html' };
  const POST = { 'saye-roshan': 'books.html', adat: 'books.html', podcast: 'podcast.html', videos: 'videos.html', test: 'test.html' };
  const PAGE = { '/work': 'videos.html', '/journal': 'books.html', '/services': 'services.html', '/contact': 'services.html', '/privacy': 'terms.html', '/terms': 'terms.html', '/': 'index.html' };
  // آدرس‌ها نسبی‌اند تا سایت در زیرپوشه (پیش‌نمایش) هم «not found» ندهد
  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.ctrlKey || e.metaKey) return;
    // دکمه‌های داخل کارت‌های «خدمات سفیران» را services-links.js به صفحه‌ی همان خدمت می‌برد
    if (a.closest('article:has(.ca-svc)')) return;
    const text = a.textContent.replace(/\s+/g, ' ').trim();
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    // دکمه‌ی بالای صفحه «ثبت‌نام کلاس‌ها و مشاوره‌های ۱۴۰۵» ← بخش «خدمات سفیران» همین صفحه
    if (a.closest('#hero') && text.includes('مشاوره')) {
      stop(); document.getElementById('forecast-board')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
    }
    // «ثبت‌نام کلاس» ← فهرست کلاس‌ها
    if (a.closest('#hero') && text.startsWith('ثبت‌نام کلاس')) { stop(); location.href = 'classes.html'; return; }
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.hash && u.pathname === location.pathname) return;
    // صفحه‌های جدای سایت کامل باز می‌شوند، نه با مسیریاب Next
    const file = u.pathname.split('/').pop();
    if (/\.html$/.test(file)) { stop(); location.href = file + u.search + u.hash; return; }
    const [, sec, slug] = u.pathname.split('/');
    const go = sec === 'work' && slug ? PROJ[slug] : sec === 'journal' && slug ? POST[slug] : PAGE['/' + (sec || '')] || 'services.html';
    stop();
    location.href = go || 'services.html';
  }, true);
})();

// کارت‌های دیوار بالای صفحه: هر کارت با تیترش به صفحه یا ویدیوی خودش می‌رود
(() => {
  const YT = id => `https://www.youtube.com/watch?v=${id}`;
  const CH = 'https://www.youtube.com/@JavadForooghi';
  const LINKS = [
    ['قرآن در زندگی امروز', 'videos.html'],
    ['تلاوت سوره‌ی تکویر', YT('mf7cpJT6jps')],
    ['آرامش وجود', 'books.html'],
    ['پنجره', 'about.html'],
    ['تونل زمان', 'videos.html'],
    ['تلاوت آمن الرسول', YT('lZOE6eilnmM')],
    ['کلاس‌ها', 'signup.html'],
    ['خدمات سفیران', 'services.html'],
    ['مشاوره با قرآن‌تراپی', 'signup-counseling.html'],
    ['علی ولی الله', CH],
    ['مشاوره‌ی خانواده', 'signup-family.html'],
    ['تلاوت سوره‌ی التین', YT('W_Pne9Veh2M')],
    ['اینستاگرام', 'https://www.instagram.com/dr.javadforooghi'],
    ['ضرر می‌دی', CH],
    ['شیطان مست', CH],
    ['زنگ آهن', 'https://www.youtube.com/shorts/XfoGiVunZ7o'],
    ['ترس و طمع', 'videos.html'],
    ['تلاوت ۱۴۰۵', 'videos.html'],
    ['بازی قرآنی', 'game.html'],
    ['نبرد نور و سایه', 'noor-o-saye.html'],
  ];
  const find = tile => { const t = tile.textContent; const hit = LINKS.find(([k]) => t.includes(k)); return hit && hit[1]; };
  const open = url => { if (/^https?:/.test(url)) window.open(url, '_blank', 'noopener'); else location.href = url; };
  // نکته: ری‌اکت بعد از بار شدن ممکن است کل بخش را دوباره بسازد، پس هر بار از نو پیدایش می‌کنیم
  const mark = () => document.querySelectorAll('#hero [class*="aspect-[5/6]"]').forEach(tile => {
    const url = find(tile);
    if (!url || tile.dataset.link) return;
    tile.dataset.link = url;
    tile.removeAttribute('aria-hidden');
    tile.setAttribute('role', 'link');
    tile.tabIndex = 0;
    tile.style.cursor = 'pointer';
  });
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; mark(); }); } };
  const start = () => { mark(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  document.addEventListener('click', e => {
    const tile = e.target.closest && e.target.closest('#hero [data-link]');
    if (!tile || e.target.closest('button')) return;
    open(tile.dataset.link);
  });
  document.addEventListener('keydown', e => {
    const tile = e.target.closest && e.target.closest('#hero [data-link]');
    if (tile && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(tile.dataset.link); }
  });
})();

// لینک‌هایی که قالب اشتباه ساخته: شبکه‌های اجتماعی قالب، شماره‌ی تلفن و چند دکمه‌ی صفحه‌ی اول
(() => {
  const IG = 'https://www.instagram.com/dr.javadforooghi', YTC = 'https://www.youtube.com/@JavadForooghi';
  const BY_HOST = { 'www.instagram.com': IG, 'www.tiktok.com': YTC, 'www.youtube.com': 'index.html', 'www.linkedin.com': 'tel:09150900177' };
  const BY_TEXT = [['همه‌ی ویدیوها', 'videos.html'], ['آرشیوتلاوت‌های دکتر جواد فروغی', 'videos.html'], ['نوشته‌های دکتر جواد فروغی', 'books.html'],
                   ['حریم خصوصی', 'terms.html'], ['قوانین سایت', 'terms.html']];
  const set = (a, url) => { if (a.getAttribute('href') !== url) a.setAttribute('href', url); };
  const fix = () => document.querySelectorAll('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (/updraft/i.test(h)) {
      const host = new URL(h).host;
      // x.com تکراری است و در سایت حسابی ندارد
      if (host === 'x.com') { (a.closest('li') || a).style.display = 'none'; return; }
      const url = BY_HOST[host];
      if (!url) return;
      set(a, url);
      if (!/^https?:/.test(url)) a.removeAttribute('target');
      const lab = a.getAttribute('aria-label');
      if (lab) a.setAttribute('aria-label', lab.replace(/Updraft on/i, 'سفیران در'));
      return;
    }
    if (/^mailto:0/.test(h)) { set(a, 'tel:' + h.slice(7).replace(/\s/g, '')); return; }
    const text = a.textContent.replace(/\s+/g, ' ').trim();
    // «همه‌ی خدمات، با جزئیات» همان شش کارت را دوباره نشان می‌داد؛ هر کارت خودش صفحه‌ی خدمتش را باز می‌کند
    if (text.startsWith('همه‌ی خدمات')) { a.style.display = 'none'; return; }
    const hit = BY_TEXT.find(([k]) => text.startsWith(k));
    if (hit) set(a, hit[1]);
  });
  let q;
  const later = () => { clearTimeout(q); q = setTimeout(fix, 150); };
  addEventListener('load', fix); fix();
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
  // متن بعضی دکمه‌ها با انیمیشن دیرتر کامل می‌شود
  setTimeout(fix, 2500);
})();

// کارت‌های ویدیوی بخش «محتوا»: یک عکس ثابت از ویدیوهای پیج و یوتیوب دکتر فروغی (ویدیوی متحرک صفحه را سنگین می‌کرد)؛ کلیک روی هر کارت اینستاگرام دکتر را باز می‌کند
(() => {
  const IG = 'https://www.instagram.com/dr.javadforooghi';
  const PICS = [
    ['تلاوت سوره‌ی تکویر', 'takvir'], ['تلاوت سوره‌ی حمد', 'hamd'], ['تلاوت نوستالژی', 'nostalgia'], ['پنجره', 'panjere'],
    ['زنگ آهن', 'zang'], ['شیطان مست', 'sheytan'], ['علی ولی الله', 'ali-vali'], ['تلاوت کودکی', 'kodaki'],
    ['دورهمی', 'dorehami'], ['گفتار کوتاه', 'goftar'], ['تلاوت آمن الرسول', 'amanarrasul'], ['تونل زمان', 'tunnel'],
    ['ترس و طمع', 'tars'], ['انسان در ضرر است', 'zarar'], ['سایه روشن', 'saye-roshan'],
  ];
  const add = () => document.querySelectorAll('#content [class*="aspect-[9/16]"]').forEach(card => {
    if (card.querySelector('img.sf-wall')) return;
    const hit = PICS.find(([k]) => card.textContent.includes(k));
    const box = card.querySelector(':scope > div');
    if (!hit || !box) return;
    const im = document.createElement('img');
    im.className = 'sf-wall';
    Object.assign(im, { src: `img/wall/${hit[1]}.webp`, alt: '', loading: 'lazy', decoding: 'async', draggable: false });
    im.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';
    if (box.querySelector('img')) box.appendChild(im);
    else {
      // کارت‌های فقط‌نوشته: عکس پشت نوشته و یک سایه‌ی تیره زیرش تا نوشته خوانا بماند
      box.style.position = 'relative'; box.style.zIndex = '1';
      box.style.background = 'linear-gradient(to top,rgba(0,0,0,.72),rgba(0,0,0,.05) 55%)';
      card.prepend(im);
    }
    card.dataset.ig = '1';
    card.setAttribute('role', 'link');
    card.style.cursor = 'pointer';
  });
  document.addEventListener('click', e => {
    const card = e.target.closest && e.target.closest('#content [data-ig]');
    if (!card) return;
    e.preventDefault();
    window.open(card.dataset.url || IG, '_blank', 'noopener');
  });
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; add(); }); } };
  const start = () => { add(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// دیوار تلاوت‌ها با تازه‌ترین ویدیوها پر می‌شود (قانون امیرحسین 2026-12-01: «نه پربازدید، فقط جدید»)
// کار هفتگی سرور هر جمعه wall.json را می‌سازد؛ عکس‌هایی که امیرحسین خودش می‌دهد در MANUAL می‌آیند و جلوتر از همه می‌نشینند
(() => {
  const MANUAL = [
    // { platform: 'instagram', title: '…', url: 'https://www.instagram.com/reel/…/', img: 'img/wall/new/01.webp', viewsText: '' },
  ];
  const BASE = location.hostname.endsWith('safiraninst.ir') ? '' : 'https://safiraninst.ir';
  const ICON = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5.5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none"></circle>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"></rect><polygon points="10 9 15 12 10 15" fill="currentColor" stroke="none"></polygon>',
  };
  const NAME = { instagram: 'اینستاگرام', youtube: 'یوتیوب' };
  let items = MANUAL;
  // هر ستون ۵ کارت دارد (و برای چرخش، تکرار همان ۵ تا)؛ تازه‌ترین‌ها سر هر سه ستون می‌نشینند
  const fill = () => {
    const cards = [...document.querySelectorAll('#content [class*="aspect-[9/16]"]')];
    const keys = [];
    cards.forEach(c => {
      if (!c.dataset.key) c.dataset.key = (c.querySelector('p') || c).textContent.trim();
      if (!keys.includes(c.dataset.key)) keys.push(c.dataset.key);
    });
    const per = Math.ceil(keys.length / 3) || 1;
    cards.forEach(c => {
      const slot = keys.indexOf(c.dataset.key);
      const k = (slot % per) * 3 + Math.floor(slot / per);
      const it = items[k];
      const badge = c.querySelector(':scope > span.absolute.left-3');
      if (!it) {
        // کارت بدون ویدیوی تازه: عدد ساختگی قالب و آیکون‌های تیک‌تاک و پینترست برداشته می‌شوند
        if (badge && !badge.dataset.done) { badge.dataset.done = '1'; badge.querySelector('svg').innerHTML = ICON.instagram; badge.querySelector('span').textContent = NAME.instagram; }
        return;
      }
      if (c.dataset.url === it.url) return;
      const im = c.querySelector('img.sf-wall');
      if (!im) return;
      im.src = /^https?:|^img\//.test(it.img) ? it.img : BASE + it.img;
      const p = c.querySelector('p'); if (p) p.textContent = it.title;
      if (badge) { badge.dataset.done = '1'; badge.querySelector('svg').innerHTML = ICON[it.platform] || ICON.instagram; badge.querySelector('span').textContent = NAME[it.platform] || ''; }
      c.dataset.url = it.url;
      c.setAttribute('aria-label', it.title);
    });
  };
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; fill(); }); } };
  const start = () => { fill(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  fetch(BASE + '/wall-data/wall.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => {
    if (!d || !Array.isArray(d.items)) return;
    const seen = new Set(MANUAL.map(x => x.url));
    items = [...MANUAL, ...d.items.filter(x => x.url && x.img && !seen.has(x.url))];
    document.querySelectorAll('#content [data-url]').forEach(c => delete c.dataset.url);
    fill();
  }).catch(() => {});
})();

/* مهر و نشانی مؤسسه از بخش حذف‌شده‌ی «باور ما» بیاید زیر تیتر صفحه‌ی اول، بالای نوار مشکی */
(() => {
  let tries = 0;
  const move = () => {
    const row = document.querySelector('#manifesto > div > div.mt-12');
    const note = [...document.querySelectorAll('#hero p')].find(p => /در مشهد/.test(p.textContent));
    if (!row || !note) return ++tries < 40 && setTimeout(move, 250);
    row.classList.add('hero-seal');
    note.closest('[data-reveal]').insertAdjacentElement('afterend', row);
    const m = document.getElementById('manifesto'); if (m) m.style.display = 'none';
  };
  if (document.readyState === 'complete') setTimeout(move, 300); else window.addEventListener('load', () => setTimeout(move, 300));
})();
