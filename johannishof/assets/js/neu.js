/* Der Johannishof, Entwurf v5 – Interaktion.
   Ohne JavaScript bleibt alles bedienbar: Fotos öffnen als Bild, die Formulare senden direkt an Lodgify. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const DAY = 864e5;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;

  /* Drohnenfilm: öffnet im Vollbild, Größe passend zum Bildschirm */
  const filmBtn = $('[data-film]'), filmBox = $('#filmbox');
  if (filmBtn && filmBox && filmBox.showModal) {
    const v = $('video', filmBox);
    filmBtn.hidden = false;
    filmBtn.addEventListener('click', () => {
      if (!v.src) {
        const tall = matchMedia('(max-width: 1100px) and (orientation: portrait)').matches;
        v.src = tall ? v.dataset.srcTall : (innerWidth * devicePixelRatio > 1600 && !saveData ? v.dataset.srcWide : v.dataset.srcMid);
      }
      filmBox.showModal();
      v.play().catch(() => {});
    });
    filmBox.addEventListener('click', (e) => { if (e.target.closest('[data-film-close]') || e.target === filmBox) filmBox.close(); });
    filmBox.addEventListener('close', () => v.pause());
  }

  /* Kopfzeile wird nach dem Startbild fest, Handy-Leiste erscheint, Startbild gleitet langsamer */
  const top = $('[data-top]'), dock = $('.dock'), heroSec = $('.hero'), par = $('.hero__par'), heroText = $('.hero__text'), heroMedia = $('.hero__media');
  let onScrollFx;
  const onScroll = () => {
    const y = scrollY, h = heroSec ? heroSec.offsetHeight : 600;
    const mh = heroMedia ? heroMedia.offsetHeight : h;
    top.classList.toggle('is-solid', y > Math.min(h, mh) - 80);
    if (dock) {
      const b = $('#buchen').getBoundingClientRect();
      dock.classList.toggle('is-on', y > h && !(b.top < innerHeight && b.bottom > 0));
    }
    if (!still && par && y < h * 1.2) {
      par.style.transform = `translate3d(0, ${(y * 0.32).toFixed(1)}px, 0)`;
      if (heroText) heroText.style.opacity = Math.max(0, 1 - y / (h * 0.55)).toFixed(3);
    }
  };
  /* Kapitel-Auftakt: Bild zoomt beim Hereinkommen zurück und dunkelt ab, sobald die Fotos darüber gleiten */
  const covers = $$('.chap__cover');
  const coverFx = () => {
    const vh = innerHeight;
    covers.forEach((c) => {
      const sec = c.parentElement, r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = Math.min(1, Math.max(0, 1 - r.top / vh));            // 0 → 1 beim Hereinscrollen
      const q = Math.min(1, Math.max(0, -r.top / (vh * 0.9)));       // 0 → 1 während die Fotos darübergleiten
      c.style.setProperty('--p', p.toFixed(3));
      c.style.setProperty('--q', q.toFixed(3));
    });
  };
  /* Einleitung: Wörter leuchten nacheinander auf */
  const introH = $('.intro h2');
  let words = [];
  if (introH && !still) {
    introH.innerHTML = introH.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
    words = $$('.w', introH);
  }
  const introFx = () => {
    if (!words.length) return;
    const r = introH.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5)));
    const n = p * words.length;
    words.forEach((w, i) => w.style.setProperty('--o', Math.min(1, Math.max(0, n - i)).toFixed(2)));
  };
  onScrollFx = onScroll;
  if (!still) { const base = onScroll; onScrollFx = () => { base(); coverFx(); introFx(); }; }

  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScrollFx(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', () => onScrollFx());
  onScrollFx();

  /* Fotos und Kapitel-Titel öffnen sich, sobald sie ins Bild kommen */
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    $$('.mosaic .ph, .chap__cover').forEach((el) => io.observe(el));
  } else {
    $$('.mosaic .ph, .chap__cover').forEach((el) => el.classList.add('is-in'));
  }

  /* Lage-Karte: Reiter wählen eine Gruppe, ein Ziel zeichnet den Weg vom Haus */
  const map = $('[data-map]');
  if (map) {
    const route = $('.map__route', map), home = $('.map__home', map);
    const hm = /translate\(([\d.]+),([\d.]+)\)/.exec(home.getAttribute('transform'));
    const hx = +hm[1], hy = +hm[2];
    const pts = $$('.map__pt', map), items = $$('.map__item', map), tabs = $$('.map__tab', map);
    const pick = (btn) => {
      items.forEach((b) => b.classList.toggle('is-on', b === btn));
      pts.forEach((p) => p.classList.toggle('is-on', p.dataset.id === btn.dataset.id));
      const x = +btn.dataset.x, y = +btn.dataset.y;
      const mx = (hx + x) / 2 + (y - hy) * 0.18, my = (hy + y) / 2 - (x - hx) * 0.18;
      route.setAttribute('d', `M${hx},${hy} Q${mx.toFixed(1)},${my.toFixed(1)} ${x},${y}`);
      route.style.setProperty('--len', route.getTotalLength().toFixed(0));
      route.classList.toggle('is-draw', false);
      void route.getBoundingClientRect();
      route.classList.toggle('is-draw', true);
    };
    const show = (gid) => {
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.tab === gid)));
      $$('.map__panel', map).forEach((p) => p.toggleAttribute('data-off', p.dataset.panel !== gid));
      pts.forEach((p) => p.classList.toggle('is-group', p.dataset.g === gid));
      pick($(`.map__panel[data-panel="${gid}"] .map__item`, map));
    };
    tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.tab)));
    items.forEach((b) => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('mouseenter', () => pick(b));
      b.addEventListener('focus', () => pick(b));
    });
    pts.forEach((p) => p.addEventListener('click', () => {
      const b = $(`.map__item[data-id="${p.dataset.id}"]`, map);
      const panel = b.closest('.map__panel');
      if (panel.hasAttribute('data-off')) show(panel.dataset.panel);
      pick(b);
    }));
    show(tabs[0].dataset.tab);
  }

  /* Datum und Buchung */
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const parse = (v) => (v ? new Date(v + 'T12:00:00') : null);
  const nights = (a, b) => Math.round((b - a) / DAY);
  const euro = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' €';
  const range = (lo, hi) => (lo === hi ? euro(lo) : `${euro(lo)} bis ${euro(hi)}`);
  const minNights = (a, b) => {
    for (let t = a.getTime(); t < b.getTime(); t += DAY) { const m = new Date(t).getMonth() + 1; if (m === 7 || m === 8) return 4; }
    return 3;
  };
  const today = iso(new Date());
  const forms = [$('#quick'), $('#book')].filter(Boolean);
  const book = $('#book');
  let P = null;

  const calc = () => {
    if (!book) return;
    const f = book.elements, out = $('.book__calc', book);
    const a = parse(f.arrival.value), d = parse(f.departure.value);
    if (!P || !a || !d || d <= a) { out.hidden = true; return; }
    const n = nights(a, d), g = +f.adults.value, k = +f.keller.value;
    const N = `${n} ${n === 1 ? 'Nacht' : 'Nächte'}`;
    const lines = [[`Haupthaus, ${N}`, n * P.haupthausProNacht[0], n * P.haupthausProNacht[1]], ['Endreinigung', P.haupthausEndreinigung, P.haupthausEndreinigung]];
    if (g > 6) lines.push([`Apartment, ${N}`, n * P.apartmentProNacht[0], n * P.apartmentProNacht[1]], ['Endreinigung Apartment', P.apartmentEndreinigung, P.apartmentEndreinigung]);
    if (k) lines.push([k === 150 ? 'Weinkeller, 1 Abend' : 'Weinkeller, 2 Abende', k, k]);
    const dl = $('.book__lines', book);
    dl.textContent = '';
    let lo = 0, hi = 0;
    lines.forEach(([t, l, h]) => {
      lo += l; hi += h;
      const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = t; dd.textContent = range(l, h); row.append(dt, dd); dl.append(row);
    });
    $('.book__total strong', book).textContent = range(lo, hi);
    out.hidden = false;
  };

  const sync = (src) => {
    forms.forEach((f) => {
      if (f === src) return;
      ['arrival', 'departure', 'adults'].forEach((n) => { f.elements[n].value = src.elements[n].value; });
      f.elements.departure.min = src.elements.departure.min;
    });
    calc();
  };

  forms.forEach((f) => {
    const a = f.elements.arrival, d = f.elements.departure;
    a.min = today; d.min = today;
    a.addEventListener('change', () => {
      if (a.value) {
        d.min = iso(new Date(parse(a.value).getTime() + DAY));
        if (!d.value || d.value <= a.value) d.value = iso(new Date(parse(a.value).getTime() + 3 * DAY));
      }
      sync(f);
    });
    d.addEventListener('change', () => sync(f));
    f.elements.adults.addEventListener('change', () => sync(f));
    const msg = $('[role="status"]', f);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const A = parse(a.value), D = parse(d.value);
      if (!A || !D) { msg.textContent = 'Bitte wählen Sie An- und Abreise.'; (A ? d : a).focus(); return; }
      const n = nights(A, D), min = minNights(A, D);
      if (n < 1) { msg.textContent = 'Die Abreise muss nach der Anreise liegen.'; d.focus(); return; }
      if (n < min) { msg.textContent = `Bitte mindestens ${min} Nächte wählen${min === 4 ? ' (Juli und August)' : ''}.`; d.focus(); return; }
      msg.textContent = '';
      const q = new URLSearchParams({ currency: 'EUR', arrival: a.value, departure: d.value, adults: f.elements.adults.value, guests: f.elements.adults.value });
      location.href = f.action + '?' + q.toString();
    });
  });
  if (book) {
    book.elements.keller.addEventListener('change', calc);
    fetch('data/johannishof.json').then((r) => r.json()).then((j) => { P = j.preise; calc(); }).catch(() => {});
  }

  /* Bewertungen: eine Stimme nach der anderen */
  const qs = $('[data-quotes]');
  if (qs) {
    const items = $$('blockquote', qs), nav = $('.voices__nav', qs), count = $('.voices__count', qs);
    let i = 0;
    const show = (n) => {
      i = (n + items.length) % items.length;
      items.forEach((q, k) => { q.classList.toggle('is-on', k === i); q.setAttribute('aria-hidden', String(k !== i)); });
      count.textContent = `${i + 1} / ${items.length}`;
    };
    nav.hidden = false;
    $$('button', nav).forEach((b) => b.addEventListener('click', () => show(i + +b.dataset.q)));
    show(0);
  }

  /* Großansicht: alle Fotos der Seite der Reihe nach, Grundrisse einzeln */
  const lb = $('#lb');
  if (lb && lb.showModal) {
    const img = $('.lb__img', lb), cnt = $('.lb__count', lb);
    const photos = $$('a.ph');
    let set = photos, at = 0;
    const open = (list, k) => {
      set = list; at = k; render();
      if (!lb.open) lb.showModal();
    };
    const render = () => {
      const a = set[at];
      img.src = a.href; img.alt = a.dataset.alt || '';
      cnt.textContent = set.length > 1 ? `${at + 1} / ${set.length}` : '';
      $$('.lb__prev, .lb__next', lb).forEach((b) => { b.hidden = set.length < 2; });
      const nx = set[(at + 1) % set.length]; if (nx) (new Image()).src = nx.href;
    };
    const go = (d) => { at = (at + d + set.length) % set.length; render(); };
    photos.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const shown = photos.filter((p) => p.offsetParent !== null);   // doppelte Bilder je nach Bildschirm ausblenden
      open(shown, Math.max(0, shown.indexOf(a)));
    }));
    $$('[data-plan]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open([a], 0); }));
    lb.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lb]');
      if (b) { if (b.dataset.lb === 'close') lb.close(); else go(+b.dataset.lb); }
      else if (e.target === lb) lb.close();
    });
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null; });
    lb.addEventListener('close', () => { img.removeAttribute('src'); });
  }
})();
