/* Der Johannishof – Interaktion
   Ohne JavaScript bleibt alles bedienbar: Fotos öffnen als Bild, die Buchungsbox sendet direkt an Lodgify. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const MAIL = 'info@derjohannishof.de';
  const DAY = 864e5;

  /* Datumshilfen */
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const parse = (v) => (v ? new Date(v + 'T12:00:00') : null);
  const nightsBetween = (a, b) => Math.round((b - a) / DAY);
  const euro = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' €';
  const range = (lo, hi) => (lo === hi ? euro(lo) : `${euro(lo)} – ${euro(hi)}`);
  const today = iso(new Date());

  // Mindestaufenthalt: 3 Nächte, 4 sobald eine Nacht im Juli oder August liegt
  const minNights = (a, b) => {
    for (let t = a.getTime(); t < b.getTime(); t += DAY) {
      const m = new Date(t).getMonth() + 1;
      if (m === 7 || m === 8) return 4;
    }
    return 3;
  };

  /* Reisedaten: Buchungsbox und Anfrageformular bleiben gleich */
  const book = $('#book');
  const quick = $('#quick');
  const ask = $('#inquiry');
  const pairs = [[quick, 'arrival', 'departure', 'adults'], [book, 'arrival', 'departure', 'adults'], [ask, 'anreise', 'abreise', 'gaeste']].filter((p) => p[0]);
  pairs.forEach(([f, a, d, g]) => {
    const ai = f.elements[a], di = f.elements[d];
    ai.min = today; di.min = today;
    ai.addEventListener('change', () => {
      if (ai.value) {
        di.min = iso(new Date(parse(ai.value).getTime() + DAY));
        if (!di.value || di.value <= ai.value) di.value = iso(new Date(parse(ai.value).getTime() + 3 * DAY));
      }
      sync(f);
    });
    di.addEventListener('change', () => sync(f));
    f.elements[g].addEventListener('change', () => sync(f));
  });
  function sync(src) {
    const [, a, d, g] = pairs.find((p) => p[0] === src);
    const v = { a: src.elements[a].value, d: src.elements[d].value, g: src.elements[g].value };
    pairs.forEach(([f, a2, d2, g2]) => {
      if (f === src) return;
      f.elements[a2].value = v.a; f.elements[d2].value = v.d;
      if ([...f.elements[g2].options].some((o) => o.value === v.g)) f.elements[g2].value = v.g;
    });
    calc();
  }

  /* Buchungsbox mit Preisschätzung */
  let P = null;
  const calc = () => {
    if (!book) return;
    const f = book.elements, out = $('.book__calc', book);
    const a = parse(f.arrival.value), d = parse(f.departure.value);
    if (!P || !a || !d || d <= a) { out.hidden = true; return; }
    const n = nightsBetween(a, d), guests = +f.adults.value, keller = +f.keller.value;
    const N = `${n} ${n === 1 ? 'Nacht' : 'Nächte'}`;
    const lines = [[`Haupthaus, ${N}`, n * P.haupthausProNacht[0], n * P.haupthausProNacht[1]], ['Endreinigung', P.haupthausEndreinigung, P.haupthausEndreinigung]];
    if (guests > 6) lines.push([`Apartment, ${N}`, n * P.apartmentProNacht[0], n * P.apartmentProNacht[1]], ['Endreinigung Apartment', P.apartmentEndreinigung, P.apartmentEndreinigung]);
    if (keller) lines.push([keller === 150 ? 'Weinkeller, 1 Abend' : 'Weinkeller, 2 Abende', keller, keller]);
    const dl = $('.book__lines', book);
    dl.innerHTML = '';
    let lo = 0, hi = 0;
    lines.forEach(([t, l, h]) => {
      lo += l; hi += h;
      const row = document.createElement('div');
      row.innerHTML = '<dt></dt><dd></dd>';
      row.firstChild.textContent = t; row.lastChild.textContent = range(l, h);
      dl.appendChild(row);
    });
    $('.book__total strong', book).textContent = range(lo, hi);
    out.hidden = false;
  };
  if (book) {
    book.addEventListener('change', calc);
    fetch('data/johannishof.json').then((r) => r.json()).then((j) => { P = j.preise; calc(); }).catch(() => {});
  }
  // Weiter zu Lodgify, vorher Mindestaufenthalt prüfen
  const goBook = (form, msg) => (e) => {
    e.preventDefault();
    const f = form.elements;
    const a = parse(f.arrival.value), d = parse(f.departure.value);
    if (!a || !d) { msg.textContent = 'Bitte wählen Sie An- und Abreise.'; (a ? f.departure : f.arrival).focus(); return; }
    const n = nightsBetween(a, d), min = minNights(a, d);
    if (n < 1) { msg.textContent = 'Die Abreise muss nach der Anreise liegen.'; f.departure.focus(); return; }
    if (n < min) { msg.textContent = `Bitte mindestens ${min} Nächte wählen${min === 4 ? ' (Juli und August)' : ''}.`; f.departure.focus(); return; }
    msg.textContent = '';
    const q = new URLSearchParams({ currency: 'EUR', arrival: f.arrival.value, departure: f.departure.value, adults: f.adults.value, guests: f.adults.value });
    location.href = form.action + '?' + q.toString();
  };
  if (book) book.addEventListener('submit', goBook(book, $('.book__msg', book)));
  if (quick) quick.addEventListener('submit', goBook(quick, $('.quick__msg', quick)));

  /* Start: Bilder wechseln langsam, Kopfzeile wird nach dem Startbild weiß */
  const hero = $('.hero');
  const top = $('.top--hero');
  if (top && hero) {
    const onScroll = () => top.classList.toggle('is-solid', hero.getBoundingClientRect().bottom < 80);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  if (hero) {
    const imgs = $$('.hero__img', hero), dots = $$('.hero__dots button', hero);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let k = 0, timer = null;
    const go = (n) => {
      imgs[k].classList.remove('is-on'); imgs[k].classList.add('is-past');
      k = (n + imgs.length) % imgs.length;
      const img = imgs[k];
      img.classList.remove('is-past');
      void img.offsetWidth; // Zoom neu starten
      img.classList.add('is-on');
      dots.forEach((d, i) => (i === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
      const nx = imgs[(k + 1) % imgs.length]; nx.loading = 'eager';
    };
    const play = () => { clearInterval(timer); if (!still) timer = setInterval(() => { if (!document.hidden) go(k + 1); }, 6500); };
    dots.forEach((d, i) => d.addEventListener('click', () => { go(i); play(); }));
    imgs[1] && (imgs[1].loading = 'eager');
    play();
  }

  /* Bildstrecke: am Computer läuft sie beim Runterscrollen seitlich durch */
  const reel = $('.reel');
  if (reel) {
    const track = $('.reel__track', reel);
    const wide = matchMedia('(min-width: 861px)');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let dist = 0;
    const move = () => {
      if (!reel.classList.contains('reel--pin')) return;
      const p = Math.min(1, Math.max(0, -reel.getBoundingClientRect().top / Math.max(1, reel.offsetHeight - innerHeight)));
      track.style.transform = 'translate3d(' + (-p * dist) + 'px,0,0)';
    };
    const size = () => {
      const pin = wide.matches && !calm.matches;
      reel.classList.toggle('reel--pin', pin);
      if (!pin) { reel.style.height = ''; track.style.transform = ''; return; }
      dist = Math.max(0, track.scrollWidth - innerWidth);
      reel.style.height = (dist + innerHeight) + 'px';
      move();
    };
    addEventListener('scroll', () => requestAnimationFrame(move), { passive: true });
    addEventListener('resize', size);
    if (wide.addEventListener) wide.addEventListener('change', size);
    $$('img', reel).forEach((i) => { if (!i.complete) i.addEventListener('load', size, { once: true }); });
    size();
  }

  /* Anlässe: Name antippen oder überfahren zeigt Text und Bild */
  const occ = $$('.occ__item');
  const pick = (li) => occ.forEach((o) => {
    o.classList.toggle('is-on', o === li);
    $('.occ__name', o).setAttribute('aria-expanded', String(o === li));
  });
  occ.forEach((li) => {
    const b = $('.occ__name', li);
    b.addEventListener('click', () => pick(li));
    b.addEventListener('focus', () => pick(li));
    b.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) pick(li); });
  });

  /* Leiste unten auf dem Handy: erscheint nach den Fotos, verschwindet bei der Buchungsbox und beim Formular */
  const dock = $('.dock');
  if (dock && 'IntersectionObserver' in window) {
    const seen = new Map();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target, e.isIntersecting));
      const [start, side, form] = ['.hero', '#buchen', '#anfrage'].map((q) => seen.get($(q)));
      dock.classList.toggle('is-on', !start && !side && !form);
    });
    ['.hero', '#buchen', '#anfrage'].forEach((q) => io.observe($(q)));
  }

  /* Alle Fotos */
  const album = $('#album');
  if (album && album.showModal) {
    $$('[data-album-open]').forEach((b) => b.addEventListener('click', () => { album.showModal(); album.scrollTop = 0; }));
    $$('[data-album-close]').forEach((b) => b.addEventListener('click', () => album.close()));
  }

  /* Großansicht: jedes Foto öffnet sich mit seinen Nachbarn aus derselben Gruppe */
  const box = $('#lightbox');
  if (box && box.showModal) {
    const big = $('img', box), cap = $('.lightbox__cap', box);
    let set = [], i = 0;
    const show = (k) => {
      i = (k + set.length) % set.length;
      big.src = set[i].getAttribute('href');
      big.alt = set[i].dataset.caption || '';
      cap.textContent = set.length > 1 ? `${big.alt} (${i + 1} von ${set.length})` : big.alt;
      $('.lightbox__prev', box).hidden = $('.lightbox__next', box).hidden = set.length < 2;
      const nx = set[(i + 1) % set.length];
      if (nx) new Image().src = nx.getAttribute('href');
    };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a.ph, a[data-plan]');
      if (!a) return;
      e.preventDefault();
      const group = a.matches('[data-plan]') ? null : a.closest('[data-set]');
      set = group ? $$('a.ph', group) : [a];
      show(set.indexOf(a));
      box.showModal();
    });
    $('.lightbox__prev', box).addEventListener('click', () => show(i - 1));
    $('.lightbox__next', box).addEventListener('click', () => show(i + 1));
    $('.lightbox__close', box).addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(i + 1);
      if (e.key === 'ArrowLeft') show(i - 1);
    });
    let x0 = null;
    box.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    box.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) show(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  }

  /* Karte */
  const map = $('[data-map]');
  if (map) {
    // Ausschnitt der schematischen Karte (passt zum viewBox 1000 × 906)
    const B = { lon0: 9.885, lat0: 49.808, kx: 15385, ky: 23846, w: 1000, h: 906 };
    const pins = $('.map__pins', map), card = $('.map__card', map);
    const items = $$('.map__list button', map);
    const name = (b) => b.firstChild.textContent.trim();
    const select = (b) => {
      items.forEach((x, k) => { x.setAttribute('aria-pressed', String(x === b)); pinEls[k].classList.toggle('is-on', x === b); });
      const img = $('img', card), link = $('a', card);
      card.classList.toggle('no-img', !b.dataset.img);
      if (b.dataset.img) { img.src = `images/${b.dataset.img}-sm.webp`; img.alt = name(b); }
      $('strong', card).textContent = name(b);
      $('span', card).textContent = $('span', b).textContent;
      link.hidden = !b.dataset.url;
      if (b.dataset.url) link.href = b.dataset.url;
    };
    const pinEls = items.map((b) => {
      const p = document.createElement('button');
      p.type = 'button';
      p.className = 'pin' + (b.hasAttribute('data-home') ? ' pin--home' : '');
      p.tabIndex = -1;
      p.setAttribute('aria-hidden', 'true');
      p.style.left = (((+b.dataset.lon - B.lon0) * B.kx) / B.w) * 100 + '%';
      p.style.top = (((B.lat0 - +b.dataset.lat) * B.ky) / B.h) * 100 + '%';
      const lab = document.createElement('span');
      lab.className = 'pin__label';
      lab.textContent = name(b);
      p.appendChild(lab);
      p.addEventListener('click', () => select(b));
      pins.appendChild(p);
      return p;
    });
    items.forEach((b) => b.addEventListener('click', () => select(b)));
    select(items[0]);
  }

  /* Anfrageformular */
  if (ask) {
    const msg = $('.form__msg', ask);
    const say = (t, ok) => { msg.textContent = t; msg.className = 'form__msg ' + (ok ? 'is-ok' : 'is-bad'); };
    const mailto = (d) => {
      const body = [
        `Name: ${d.vorname} ${d.nachname}`, `E-Mail: ${d.email}`, d.telefon && `Telefon: ${d.telefon}`,
        `Anreise: ${d.anreise}`, `Abreise: ${d.abreise}`, `Gäste: ${d.gaeste}`,
        d.weinkeller && 'Interesse am Weinkeller: ja', '', d.nachricht || '',
      ].filter((x) => x !== undefined && x !== false && x !== null).join('\n');
      return `mailto:${MAIL}?subject=${encodeURIComponent(`Anfrage Johannishof ${d.anreise} bis ${d.abreise}`)}&body=${encodeURIComponent(body)}`;
    };
    ask.addEventListener('submit', async (e) => {
      e.preventDefault();
      $$('[aria-invalid]', ask).forEach((x) => x.removeAttribute('aria-invalid'));
      const bad = $$('input[required], select[required]', ask).filter((x) => (x.type === 'checkbox' ? !x.checked : !x.value.trim() || !x.checkValidity()));
      const a = parse(ask.elements.anreise.value), d = parse(ask.elements.abreise.value);
      const order = a && d && d <= a;
      if (order) bad.push(ask.elements.abreise);
      if (bad.length) {
        bad.forEach((x) => x.setAttribute('aria-invalid', 'true'));
        const f = bad[0];
        say(f.name === 'email' ? 'Bitte geben Sie eine gültige E-Mail-Adresse an.'
          : f.name === 'datenschutz' ? 'Bitte bestätigen Sie die Verwendung Ihrer Angaben.'
          : order && f.name === 'abreise' ? 'Die Abreise muss nach der Anreise liegen.'
          : 'Bitte füllen Sie die markierten Felder aus.', false);
        f.focus();
        return;
      }
      if (ask.elements.website.value) return; // Spam-Schutz
      const data = Object.fromEntries(new FormData(ask));
      const btn = $('button[type="submit"]', ask);
      btn.disabled = true; say('Anfrage wird gesendet …', true);
      try {
        const r = await fetch('/api/anfrage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(String(r.status));
        say('Vielen Dank! Wir haben Ihre Anfrage erhalten und melden uns umgehend.', true);
        ask.reset();
      } catch {
        say('Ihr E-Mail-Programm öffnet sich mit der fertigen Anfrage. Bitte dort auf „Senden“ tippen.', true);
        location.href = mailto(data);
      } finally { btn.disabled = false; }
    });
  }
})();
