/* Der Johannishof, Entwurf v5 „Film“ – Interaktion.
   Ohne JavaScript bleibt alles bedienbar: Fotos öffnen als Bild, die Formulare senden direkt an Lodgify. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const DAY = 864e5;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;

  /* Filme: Größe passend zum Bildschirm, nur abspielen, solange sichtbar */
  const hero = $('.hero__film');
  if (hero) {
    const tall = matchMedia('(max-width: 1100px) and (orientation: portrait)').matches;
    if (tall) hero.poster = hero.dataset.posterTall;
    hero.dataset.src = tall ? hero.dataset.srcTall : (innerWidth * devicePixelRatio > 1600 ? hero.dataset.srcWide : hero.dataset.srcMid);
  }
  const films = $$('video[data-src]');
  const pauseBtn = $('.hero__pause');
  let userPaused = false;
  if (!still && !saveData) {
    const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
        if (!(v === hero && userPaused)) v.play().catch(() => {});
      } else v.pause();
    }), { threshold: 0.05 });
    films.forEach((v) => io.observe(v));
    if (pauseBtn && hero) {
      pauseBtn.hidden = false;
      pauseBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        if (userPaused) hero.pause(); else hero.play().catch(() => {});
        pauseBtn.setAttribute('aria-pressed', String(userPaused));
        pauseBtn.setAttribute('aria-label', userPaused ? 'Film abspielen' : 'Film anhalten');
      });
    }
  }

  /* Kopfzeile wird nach dem Startbild fest, Handy-Leiste erscheint */
  const top = $('[data-top]'), dock = $('.dock'), heroSec = $('.hero');
  const flight = $('.flight'), frame = $('.flight__stage');
  const onScroll = () => {
    const y = scrollY, h = heroSec ? heroSec.offsetHeight : 600;
    top.classList.toggle('is-solid', y > h - 80);
    if (dock) {
      const b = $('#buchen').getBoundingClientRect();
      dock.classList.toggle('is-on', y > h && !(b.top < innerHeight && b.bottom > 0));
    }
    // Flug: Rahmen öffnet sich über die erste Hälfte des Abschnitts
    if (flight && !still) {
      const r = flight.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / ((r.height - innerHeight) * 0.75)));
      frame.style.setProperty('--k', (1 - p * p * (3 - 2 * p)).toFixed(4));
    }
  };
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', onScroll);
  if (still && frame) frame.style.setProperty('--k', '0');
  onScroll();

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
    photos.forEach((a, k) => a.addEventListener('click', (e) => { e.preventDefault(); open(photos, k); }));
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
