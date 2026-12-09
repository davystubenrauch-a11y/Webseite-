/* Der Johannishof – Interaktion
   Ohne JavaScript bleibt alles lesbar und bedienbar (Buchungsformular sendet direkt an Lodgify).
   Bei „Bewegung reduzieren“ entfallen Fenster-Fahrt, Parallaxe und weiches Scrollen. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LODGIFY = 'https://checkout.lodgify.com/de/sven-stubenrauch-392193/544873/reservation';
  const MAIL = 'info@derjohannishof.de';
  const DAY = 864e5;

  /* Datumshilfen */
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const parse = (v) => (v ? new Date(v + 'T12:00:00') : null);
  const nightsBetween = (a, b) => Math.round((b - a) / DAY);
  const euro = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' €';
  const today = iso(new Date());

  // Mindestaufenthalt: 3 Nächte, 4 sobald eine Nacht im Juli oder August liegt
  const minNights = (a, b) => {
    for (let t = a.getTime(); t < b.getTime(); t += DAY) {
      const m = new Date(t).getMonth() + 1;
      if (m === 7 || m === 8) return 4;
    }
    return 3;
  };

  const bookingUrl = (arrival, departure, adults) => {
    const q = new URLSearchParams({ currency: 'EUR' });
    if (arrival) q.set('arrival', arrival);
    if (departure) q.set('departure', departure);
    if (adults) { q.set('adults', adults); q.set('guests', adults); }
    return LODGIFY + '?' + q.toString();
  };

  /* Gemeinsame Reisedaten: wer irgendwo Daten wählt, findet sie überall wieder */
  const stay = { arrival: '', departure: '', adults: '4' };
  const dateForms = [
    { f: $('#quick'), a: 'arrival', d: 'departure', g: 'adults' },
    { f: $('#calc'), a: 'arrival', d: 'departure', g: 'adults' },
    { f: $('#inquiry'), a: 'anreise', d: 'abreise', g: 'gaeste' },
  ].filter((x) => x.f);

  const syncStay = (src) => {
    dateForms.forEach(({ f, a, d, g }) => {
      if (f === src) return;
      if (stay.arrival) f.elements[a].value = stay.arrival;
      if (stay.departure) f.elements[d].value = stay.departure;
      const sel = f.elements[g];
      if (sel && [...sel.options].some((o) => o.value === stay.adults)) sel.value = stay.adults;
    });
    calc && calc.update();
  };

  dateForms.forEach(({ f, a, d, g }) => {
    const ai = f.elements[a], di = f.elements[d];
    ai.min = today; di.min = today;
    ai.addEventListener('change', () => {
      stay.arrival = ai.value;
      if (ai.value) {
        const next = iso(new Date(parse(ai.value).getTime() + 3 * DAY));
        di.min = iso(new Date(parse(ai.value).getTime() + DAY));
        if (!di.value || di.value <= ai.value) { di.value = next; stay.departure = next; }
      }
      syncStay(f);
    });
    di.addEventListener('change', () => { stay.departure = di.value; syncStay(f); });
    f.elements[g] && f.elements[g].addEventListener('change', (e) => { stay.adults = e.target.value; syncStay(f); });
  });

  /* Schnellbuchung im Start */
  const quick = $('#quick');
  if (quick) {
    quick.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = $('.quick__msg', quick);
      const a = parse(quick.elements.arrival.value), d = parse(quick.elements.departure.value);
      if (!a || !d) { msg.textContent = 'Bitte wählen Sie An- und Abreise.'; (a ? quick.elements.departure : quick.elements.arrival).focus(); return; }
      const n = nightsBetween(a, d), min = minNights(a, d);
      if (n < 1) { msg.textContent = 'Die Abreise muss nach der Anreise liegen.'; quick.elements.departure.focus(); return; }
      if (n < min) { msg.textContent = `Der Mindestaufenthalt beträgt ${min} Nächte${min === 4 ? ' im Juli und August' : ''}.`; quick.elements.departure.focus(); return; }
      msg.textContent = '';
      location.href = bookingUrl(quick.elements.arrival.value, quick.elements.departure.value, quick.elements.adults.value);
    });
  }

  /* Kopfzeile, Menü, Leiste unten */
  const top = $('#top');
  const hero = $('#start');
  const dock = $('.dock');
  const onScroll = () => {
    const past = hero ? hero.getBoundingClientRect().bottom < 90 : true;
    top.classList.toggle('is-solid', past);
    if (dock) {
      const ask = $('#anfrage').getBoundingClientRect().top < innerHeight * .6;
      dock.classList.toggle('is-on', past && !ask);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuBtn = $('.menu-btn'), menu = $('#menu');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) $('a', menu).focus();
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* Etagen-Reiter */
  const tabs = $$('.tabs [role="tab"]');
  const selectTab = (t, focus) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
    const panel = $('#' + t.getAttribute('aria-controls'));
    $$('[data-viewer]', panel).forEach((v) => v._show && v._show(v._i || 0));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); selectTab(tabs[(i + k + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); selectTab(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); selectTab(tabs[tabs.length - 1], true); }
    });
  });

  /* Bildbetrachter je Etage */
  const loadImg = (img) => {
    const base = img.dataset.src;
    if (!base) return;
    if (img.hasAttribute('data-plan')) img.src = base + '.webp';
    else { img.srcset = `${base}-sm.webp 800w, ${base}.webp 1600w`; img.sizes = '(min-width: 960px) 60vw, 100vw'; img.src = base + '-sm.webp'; }
    img.removeAttribute('data-src');
  };
  $$('[data-viewer]').forEach((v) => {
    const figs = $$('.viewer__stage figure', v);
    const count = $('.viewer__count', v);
    const planBtn = $('[data-plan-btn]', v);
    const planIdx = figs.findIndex((f) => f.classList.contains('is-plan'));
    v._i = 0;
    v._show = (i) => {
      v._i = (i + figs.length) % figs.length;
      figs.forEach((f, k) => f.classList.toggle('is-on', k === v._i));
      loadImg($('img', figs[v._i]));
      loadImg($('img', figs[(v._i + 1) % figs.length]));
      count.textContent = `${v._i + 1} / ${figs.length}`;
      if (planBtn) planBtn.textContent = v._i === planIdx ? 'Fotos ansehen' : 'Grundriss ansehen';
    };
    $('[data-prev]', v).addEventListener('click', () => v._show(v._i - 1));
    $('[data-next]', v).addEventListener('click', () => v._show(v._i + 1));
    planBtn && planBtn.addEventListener('click', () => v._show(v._i === planIdx ? 0 : planIdx));
    const stage = $('.viewer__stage', v);
    let x0 = null;
    stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) v._show(v._i + (dx < 0 ? 1 : -1));
    });
    if (!v.closest('[hidden]')) v._show(0);
  });

  /* Garten-Schiene */
  $$('[data-rail]').forEach((r) => {
    const track = $('.rail__track', r);
    const step = () => Math.min(track.clientWidth * .8, 800);
    $('[data-rail-prev]', r).addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
    $('[data-rail-next]', r).addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
  });

  /* Preisrechner – Werte aus data/johannishof.json */
  let calc = null;
  const calcForm = $('#calc');
  if (calcForm) {
    const out = {
      nights: $('.calc__nights', calcForm), lines: $('.calc__lines', calcForm),
      total: $('.calc__total strong', calcForm), warn: $('.calc__warn', calcForm), book: $('#calcBook'),
    };
    let P = null;
    const range = (lo, hi) => (lo === hi ? euro(lo) : `${euro(lo)} – ${euro(hi)}`);
    calc = {
      update() {
        const f = calcForm.elements;
        out.book.href = bookingUrl(f.arrival.value, f.departure.value, f.adults.value);
        if (!P) return;
        const a = parse(f.arrival.value), d = parse(f.departure.value);
        const guests = +f.adults.value;
        const keller = +calcForm.querySelector('input[name="keller"]:checked').value;
        out.lines.innerHTML = '';
        out.warn.hidden = true;
        if (!a || !d || d <= a) { out.nights.textContent = 'Wählen Sie Ihre Reisedaten.'; out.total.textContent = '–'; return; }
        const n = nightsBetween(a, d);
        const min = minNights(a, d);
        const lines = [];
        lines.push([`Haupthaus, ${n} ${n === 1 ? 'Nacht' : 'Nächte'}`, n * P.haupthausProNacht[0], n * P.haupthausProNacht[1]]);
        lines.push(['Endreinigung Haupthaus', P.haupthausEndreinigung, P.haupthausEndreinigung]);
        if (guests > 6) {
          lines.push([`Apartment, ${n} ${n === 1 ? 'Nacht' : 'Nächte'}`, n * P.apartmentProNacht[0], n * P.apartmentProNacht[1]]);
          lines.push(['Endreinigung Apartment', P.apartmentEndreinigung, P.apartmentEndreinigung]);
        }
        if (keller) lines.push([keller === 150 ? 'Weinkeller, 1 Abend' : 'Weinkeller, 2 Abende', keller, keller]);
        let lo = 0, hi = 0;
        lines.forEach(([label, l, h]) => {
          lo += l; hi += h;
          const row = document.createElement('div');
          row.innerHTML = '<dt></dt><dd></dd>';
          row.firstChild.textContent = label; row.lastChild.textContent = range(l, h);
          out.lines.appendChild(row);
        });
        out.nights.textContent = `${n} ${n === 1 ? 'Nacht' : 'Nächte'}, ${guests} Gäste${guests > 6 ? ', mit Apartment' : ''}`;
        out.total.textContent = range(lo, hi);
        if (n < min) {
          out.warn.hidden = false;
          out.warn.textContent = `Der Mindestaufenthalt beträgt ${min} Nächte${min === 4 ? ' im Juli und August' : ''}.`;
        }
      },
    };
    calcForm.addEventListener('change', () => calc.update());
    calcForm.addEventListener('submit', (e) => e.preventDefault());
    fetch('data/johannishof.json').then((r) => r.json()).then((d) => { P = d.preise; calc.update(); }).catch(() => {
      out.nights.textContent = 'Den Preis für Ihre Daten zeigt Ihnen das Buchungssystem.';
    });
    calc.update();
  }

  /* Karte */
  const map = $('[data-map]');
  if (map) {
    // Ausschnitt der schematischen Karte (muss zum viewBox 1000 × 906 passen)
    const B = { lon0: 9.885, lat0: 49.808, kx: 15385, ky: 23846, w: 1000, h: 906 };
    const pins = $('.map__pins', map);
    const card = $('.map__card', map);
    const items = $$('.map__list button', map);
    const pinEls = items.map((b) => {
      const p = document.createElement('button');
      p.type = 'button';
      p.className = 'pin' + (b.hasAttribute('data-home') ? ' pin--home' : '');
      p.tabIndex = -1;
      p.setAttribute('aria-hidden', 'true');
      const x = ((+b.dataset.lon - B.lon0) * B.kx) / B.w * 100;
      const y = ((B.lat0 - +b.dataset.lat) * B.ky) / B.h * 100;
      p.style.left = x + '%'; p.style.top = y + '%';
      const lab = document.createElement('span');
      lab.className = 'pin__label';
      lab.textContent = b.firstChild.textContent.trim();
      p.appendChild(lab);
      p.addEventListener('click', () => select(b));
      pins.appendChild(p);
      return p;
    });
    const select = (b) => {
      items.forEach((x, i) => {
        const on = x === b;
        x.setAttribute('aria-pressed', String(on));
        pinEls[i].classList.toggle('is-on', on);
      });
      const img = $('img', card), link = $('a', card);
      card.classList.toggle('no-img', !b.dataset.img);
      if (b.dataset.img) { img.src = `images/${b.dataset.img}-sm.webp`; img.alt = b.firstChild.textContent.trim(); }
      $('strong', card).textContent = b.firstChild.textContent.trim();
      $('span', card).textContent = $('span', b).textContent;
      link.hidden = !b.dataset.url;
      if (b.dataset.url) link.href = b.dataset.url;
    };
    items.forEach((b) => b.addEventListener('click', () => select(b)));
    select(items[0]);
  }

  /* Galerie mit Großansicht */
  const box = $('#lightbox');
  const shots = $$('[data-gallery] img');
  if (box && shots.length && box.showModal) {
    let i = 0;
    const big = $('img', box), cap = $('.lightbox__cap', box);
    const show = (k) => {
      i = (k + shots.length) % shots.length;
      big.src = shots[i].dataset.full; big.alt = shots[i].alt;
      cap.textContent = `${shots[i].alt} (${i + 1} von ${shots.length})`;
    };
    shots.forEach((s, k) => s.parentElement.addEventListener('click', () => { show(k); box.showModal(); }));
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

  /* Anfrageformular */
  const form = $('#inquiry');
  if (form) {
    const msg = $('.form__msg', form);
    const say = (t, ok) => { msg.textContent = t; msg.className = 'form__msg ' + (ok ? 'is-ok' : 'is-bad'); };
    const mailto = (d) => {
      const body = [
        `Name: ${d.vorname} ${d.nachname}`, `E-Mail: ${d.email}`, d.telefon ? `Telefon: ${d.telefon}` : '',
        `Anreise: ${d.anreise}`, `Abreise: ${d.abreise}`, `Gäste: ${d.gaeste}`,
        d.weinkeller ? 'Interesse am Weinkeller: ja' : '', '', d.nachricht || '',
      ].filter((x, k) => x || k === 7).join('\n');
      return `mailto:${MAIL}?subject=${encodeURIComponent('Anfrage Johannishof ' + d.anreise + ' bis ' + d.abreise)}&body=${encodeURIComponent(body)}`;
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      $$('[aria-invalid]', form).forEach((x) => x.removeAttribute('aria-invalid'));
      const bad = $$('input[required], select[required]', form).filter((x) => (x.type === 'checkbox' ? !x.checked : !x.value.trim() || !x.checkValidity()));
      const a = parse(form.elements.anreise.value), d = parse(form.elements.abreise.value);
      if (a && d && d <= a) bad.push(form.elements.abreise);
      if (bad.length) {
        bad.forEach((x) => x.setAttribute('aria-invalid', 'true'));
        const f = bad[0];
        const why = f.name === 'email' ? 'Bitte geben Sie eine gültige E-Mail-Adresse an.'
          : f.name === 'datenschutz' ? 'Bitte bestätigen Sie die Verwendung Ihrer Angaben.'
          : f.name === 'abreise' && a && d && d <= a ? 'Die Abreise muss nach der Anreise liegen.'
          : 'Bitte füllen Sie die markierten Felder aus.';
        say(why, false); f.focus(); return;
      }
      if (form.elements.website.value) return; // Spam-Schutz
      const data = Object.fromEntries(new FormData(form));
      const btn = $('button[type="submit"]', form);
      btn.disabled = true; say('Anfrage wird gesendet …', true);
      try {
        const r = await fetch('/api/anfrage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(String(r.status));
        say('Vielen Dank! Wir haben Ihre Anfrage erhalten und melden uns umgehend.', true);
        form.reset();
      } catch (err) {
        say('Ihr E-Mail-Programm öffnet sich mit der fertigen Anfrage. Bitte dort auf „Senden“ tippen.', true);
        location.href = mailto(data);
      } finally { btn.disabled = false; }
    });
  }

  /* Bewegung: weiches Scrollen, Fenster-Fahrt, Parallaxe */
  const start = () => {
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger || reduced) return;
    gsap.registerPlugin(ScrollTrigger);

    let lenis = null;
    if (window.Lenis && matchMedia('(pointer: fine)').matches) {
      lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        const t = id.length > 1 && $(id);
        if (!t) return;
        e.preventDefault();
        lenis.scrollTo(t, { offset: id === '#start' ? 0 : -60, duration: 1.4 });
        history.replaceState(null, '', id);
      }));
    }

    /* Durch das Fenster: Läden öffnen sich, dann geht es hinein */
    const pass = $('.pass');
    if (pass) {
      pass.classList.add('pass--live');
      if (innerWidth < 861) pass.style.height = '260vh';
      const win = $('.pass__window', pass);
      const clip = $('.pass__clip', pass);
      const room = $('.pass__room', pass);
      const bars = $$('.pass__bar', pass);
      const copy = $('.pass__copy', pass);
      const cap = $('.pass__caption', pass);
      const [sl, sr] = $$('.pass__shutter', pass);
      const border = 12;
      const cover = () => {
        const r = win.getBoundingClientRect();
        const s = gsap.getProperty(win, 'scale') || 1;
        const w = r.width / s - border * 2, h = r.height / s - border * 2;
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const need = Math.max(
          (2 * Math.max(cx, innerWidth - cx)) / w,
          (2 * Math.max(cy, innerHeight - cy)) / h,
        );
        return need * 1.08;
      };
      const setClip = () => {
        const r = win.getBoundingClientRect();
        const b = border * (gsap.getProperty(win, 'scale') || 1);
        const t = Math.max(0, r.top + b), l = Math.max(0, r.left + b);
        const rr = Math.max(0, innerWidth - r.right + b), bb = Math.max(0, innerHeight - r.bottom + b);
        clip.style.clipPath = `inset(${t}px ${rr}px ${bb}px ${l}px)`;
      };
      gsap.set([sl, sr], { rotationY: 0 });
      gsap.set(room, { scale: 1.22 });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: pass, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
        onUpdate: setClip,
      });
      tl.to(sl, { rotationY: -172, duration: 1, ease: 'power2.inOut' }, 0.15)
        .to(sr, { rotationY: 172, duration: 1, ease: 'power2.inOut' }, 0.22)
        .to(win, { scale: () => cover(), duration: 2.4, ease: 'power2.in' }, 1.25)
        .to(copy, { autoAlpha: 0, y: -30, duration: 0.6 }, 1.2)
        .to(bars, { autoAlpha: 0, duration: 0.7 }, 1.9)
        .to(room, { scale: 1, duration: 2.6 }, 1.2)
        .to(cap, { autoAlpha: 1, y: 0, duration: 0.5 }, 3.5)
        .to({}, { duration: 0.6 });
      gsap.set(cap, { y: 20 });
      setClip();
      addEventListener('resize', () => requestAnimationFrame(setClip));
    }

    /* Ausblick: leichte Tiefe */
    const view = $('.view__img');
    if (view) {
      gsap.fromTo(view, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.view', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    addEventListener('load', () => ScrollTrigger.refresh());
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
