// صفحه‌ی ویدیوها: همه‌ی ویدیوهای یوتیوب دکتر فروغی از videos.json، شورت‌ها و ویدیوهای بلند در دو ردیف جدا.
// خود ویدیو اینجا بار نمی‌شود؛ فقط تصویر کوچک (روی سرور خودمان، چون یوتیوب در ایران فیلتر است) و لینک یوتیوب.
(() => {
  const root = document.getElementById('yt-page');
  if (!root) return;
  const fa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = t => t.replace(/\s*#\S+/g, '').replace(/\s*\|\s*دکتر جواد فروغی\s*$/, '').trim();
  const time = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
  const date = d => { try { return new Date(d).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return ''; } };
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';

  const card = v => {
    const url = v.short ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`;
    const title = esc(clean(v.title));
    return `<a class="yt-card yt-card--${v.short ? 'short' : 'long'}" href="${url}" target="_blank" rel="noopener" title="${title}">
      <span class="yt-card__img"><img src="img/yt/${v.id}.webp" alt="${title}" loading="lazy" decoding="async">
        ${v.short ? '' : `<span class="yt-card__time">${time(v.sec)}</span>`}
        <span class="yt-card__play"><span>${PLAY}</span></span></span>
      <span class="yt-card__title">${title}</span>
      <span class="yt-card__date">${date(v.date)}</span></a>`;
  };

  const shelf = (row, list) => {
    row.innerHTML = list.map(card).join('');
    const box = row.closest('.yt-shelf');
    box.querySelector('.yt-shelf__count').textContent = `${fa(list.length)} ویدیو`;
    const [next, prev] = box.querySelectorAll('.yt-shelf__nav button');
    // صفحه راست‌به‌چپ است: «بعدی» به سمت چپ می‌رود
    const step = () => row.clientWidth * 0.85;
    next.onclick = () => row.scrollBy({ left: -step() });
    prev.onclick = () => row.scrollBy({ left: step() });
    const sync = () => {
      const max = row.scrollWidth - row.clientWidth;
      const x = Math.abs(row.scrollLeft);
      prev.disabled = x < 4; next.disabled = x > max - 4;
    };
    row.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  };

  fetch('videos.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
    const items = d.items || [];
    shelf(root.querySelector('[data-row="short"]'), items.filter(v => v.short));
    shelf(root.querySelector('[data-row="long"]'), items.filter(v => !v.short));
  }).catch(() => {
    root.querySelectorAll('.yt-row').forEach(r => { r.innerHTML = '<p>فهرست ویدیوها الان بار نشد؛ لطفاً در یوتیوب ببینید.</p>'; });
  });
})();
