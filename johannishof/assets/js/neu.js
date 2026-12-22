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
  /* Maße nur bei Größenänderung messen, nicht bei jedem Scroll-Schritt */
  let heroH = 600, mediaH = 600, vh = innerHeight, solidAt = 520;
  const quickBar = $('.quick');
  const measure = () => {
    vh = innerHeight; heroH = heroSec ? heroSec.offsetHeight : 600; mediaH = heroMedia ? heroMedia.offsetHeight : heroH;
    // Kopfzeile wird fest, bevor die Buchungsleiste unter sie gleitet (sonst Schrift auf heller Leiste)
    const topH = top ? top.offsetHeight : 72;
    solidAt = Math.min(heroH, mediaH) - 80;
    if (quickBar && quickBar.offsetParent) solidAt = Math.min(solidAt, quickBar.getBoundingClientRect().top + scrollY - topH - 8);
  };
  measure();
  addEventListener('load', measure);
  const buchenEl = $('#buchen');
  const onScroll = () => {
    const y = scrollY;
    const b = dock && buchenEl ? buchenEl.getBoundingClientRect() : null;   // erst alles lesen …
    top.classList.toggle('is-solid', y > solidAt);     // … dann schreiben
    if (dock) dock.classList.toggle('is-on', y > heroH && !(b.top < vh && b.bottom > 0));
    if (!still && par && y < heroH * 1.2) {
      par.style.transform = `translate3d(0, ${(y * 0.32).toFixed(1)}px, 0)`;
      if (heroText) heroText.style.opacity = Math.max(0, 1 - y / (heroH * 0.55)).toFixed(3);
    }
  };
  /* Kapitel-Auftakt: Bild zoomt beim Hereinkommen zurück und dunkelt ab, sobald die Fotos darüber gleiten */
  const covers = $$('.chap__cover');
  const coverFx = () => {
    // erst alle Positionen lesen, dann schreiben – sonst misst der Browser die Seite pro Bild neu
    const rs = covers.map((c) => c.parentElement.getBoundingClientRect());
    covers.forEach((c, i) => {
      const r = rs[i], near = !(r.bottom < 0 || r.top > vh);
      if (c._near !== near) { c._near = near; c.classList.toggle('is-near', near); }
      if (!near) return;
      const p = Math.min(1, Math.max(0, 1 - r.top / vh)).toFixed(2);   // 0 → 1 beim Hereinscrollen
      const q = Math.min(1, Math.max(0, -r.top / (vh * 0.9))).toFixed(2); // 0 → 1 während die Fotos darübergleiten
      if (c._p !== p) { c._p = p; c.style.setProperty('--p', p); }
      if (c._q !== q) { c._q = q; c.style.setProperty('--q', q); }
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
    const r = introH.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5)));
    const n = p * words.length;
    words.forEach((w, i) => w.style.setProperty('--o', Math.min(1, Math.max(0, n - i)).toFixed(2)));
  };
  onScrollFx = onScroll;
  if (!still) { const base = onScroll; onScrollFx = () => { base(); coverFx(); introFx(); }; }

  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScrollFx(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', () => { measure(); onScrollFx(); });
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

  /* Datum und Buchung */
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const parse = (v) => (v ? new Date(v + 'T12:00:00') : null);
  const nights = (a, b) => Math.round((b - a) / DAY);
  const euro = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 0 }) + '\u00a0€';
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
    const pp = (x) => Math.ceil(x / n / g);
    $('.book__pp', book).textContent = `Das sind ${range(pp(lo), pp(hi))} pro Person und Nacht.`;
    // letzter Tag für die kostenlose Stornierung: 14 Tage vor Anreise (AGB)
    const free = new Date(a); free.setDate(free.getDate() - 14);
    $('.book__free', book).textContent = iso(free) >= today
      ? `Kostenlos stornierbar bis ${free.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
    out.hidden = false;
  };

  /* E-Mail-Frage nimmt die gewählten Daten mit, Weinkeller-Hinweis nur bei Bedarf */
  const ask = $('[data-ask]');
  const askFx = () => {
    if (!book) return;
    const f = book.elements, a = parse(f.arrival.value), d = parse(f.departure.value), de = (x) => x.toLocaleDateString('de-DE');
    $('.book__keller', book).hidden = !+f.keller.value;
    if (!ask) return;
    const w = a && d ? `${de(a)} bis ${de(d)}, ${f.adults.value} Gäste` : '';
    const k = +f.keller.value ? '\nWeinkeller: ' + f.keller.selectedOptions[0].textContent : '';
    ask.href = 'mailto:info@derjohannishof.de?subject=' + encodeURIComponent('Anfrage Johannishof' + (w ? ', ' + w : ''))
      + (w ? '&body=' + encodeURIComponent(`Reisedaten: ${w}${k}\n\nMeine Frage: `) : '');
  };

  const sync = (src) => {
    forms.forEach((f) => {
      if (f === src) return;
      ['arrival', 'departure', 'adults'].forEach((n) => { f.elements[n].value = src.elements[n].value; });
      f.elements.departure.min = src.elements.departure.min;
    });
    calc(); askFx();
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
    book.elements.keller.addEventListener('change', () => { calc(); askFx(); });
    fetch('data/johannishof.json').then((r) => r.json()).then((j) => { P = j.preise; calc(); }).catch(() => {});
  }

  /* Menü auf Handy und Tablet */
  const mBtn = $('.top__menu'), menu = $('#menu');
  if (mBtn && menu) {
    const set = (on) => { menu.hidden = !on; mBtn.setAttribute('aria-expanded', String(on)); top.classList.toggle('is-open', on); };
    mBtn.addEventListener('click', () => set(menu.hidden));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); mBtn.focus(); } });
    document.addEventListener('click', (e) => { if (!menu.hidden && !e.target.closest('.top')) set(false); });
    matchMedia('(min-width: 1101px)').addEventListener('change', () => set(false));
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
  /* Karte „Was ist in der Nähe?“: Zeile und Punkt hervorheben */
  const nmap = $('.nmap');
  if (nmap) {
    const rows = $$('.near__row'), pins = $$('.nmap__pin');
    const on = (n) => {
      rows.forEach((r) => r.classList.toggle('is-on', r.dataset.n === n));
      pins.forEach((p) => p.classList.toggle('is-on', p.dataset.n === n));
    };
    rows.forEach((r) => {
      r.tabIndex = 0;
      r.addEventListener('mouseenter', () => on(r.dataset.n));
      r.addEventListener('focus', () => on(r.dataset.n));
      r.addEventListener('click', () => {
        on(r.dataset.n);
        const b = nmap.getBoundingClientRect();
        if (b.bottom < 80 || b.top > innerHeight) nmap.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
      });
    });
    pins.forEach((p) => p.addEventListener('mouseenter', () => on(p.dataset.n)));
    $('.near__layout').addEventListener('mouseleave', () => on(null));
  }
  /* Lage: Ansicht umschalten; die Infokarte weicht dem Haus aus */
  const lageSec = $('.lage'), lageOver = $('.lage__over');
  const lageImgs = $$('.lage__img'), lageThumbs = $$('.lage__thumb');
  lageThumbs.forEach((t) => t.addEventListener('click', () => {
    const i = +t.dataset.view, side = lageImgs[i].dataset.side;
    const im = lageImgs[i];
    if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.srcset; }
    lageImgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
    lageThumbs.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    if (lageSec.classList.contains('lage--r') === (side === 'r')) return;
    const flip = () => { lageSec.classList.toggle('lage--r', side === 'r'); lageOver.classList.toggle('is-fading', false); };
    if (still || innerWidth <= 960) { flip(); return; }
    lageOver.classList.toggle('is-fading', true); setTimeout(flip, 300);
  }));
})();
