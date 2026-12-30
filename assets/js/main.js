/* Barcha sahifalar uchun umumiy kod. Tashqi kutubxonalar ishlatilmaydi. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const kamHarakat = matchMedia('(prefers-reduced-motion: reduce)');

function yarat(teg, xususiyat = {}, ...ichi) {
  const el = document.createElement(teg);
  for (const [k, v] of Object.entries(xususiyat)) v !== null && el.setAttribute(k, v);
  el.append(...ichi);
  return el;
}

function rasmEl(kalit, alt, balandlik, sizes = '(max-width: 700px) 100vw, 33vw') {
  return yarat('img', {
    src: `assets/img/${kalit}-800.webp`,
    srcset: `assets/img/${kalit}-800.webp 800w, assets/img/${kalit}-1600.webp 1600w`,
    sizes, alt, width: 800, height: balandlik || null, loading: 'lazy', decoding: 'async',
  });
}

/* ---------- Menyu ---------- */
(() => {
  const bosh = $('.bosh'), tugma = $('.menyu-tugma');
  if (!bosh) return;
  const yangila = () => bosh.classList.toggle('qotgan', scrollY > 40);
  addEventListener('scroll', yangila, { passive: true });
  yangila();
  const och = ochiq => {
    document.body.classList.toggle('menyu-ochiq', ochiq);
    tugma.setAttribute('aria-expanded', ochiq);
    tugma.setAttribute('aria-label', ochiq ? 'Menyuni yopish' : 'Menyuni ochish');
  };
  tugma.addEventListener('click', () => och(!document.body.classList.contains('menyu-ochiq')));
  $$('.menyu a').forEach(a => a.addEventListener('click', () => och(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menyu-ochiq')) { och(false); tugma.focus(); } });
  matchMedia('(min-width: 861px)').addEventListener('change', () => och(false));
})();

/* ---------- Videolar: faqat ekranda ko'ringanda yuklanadi va o'ynaydi ---------- */
(() => {
  const kuzat = new IntersectionObserver(yozuvlar => {
    for (const { target: v, isIntersecting } of yozuvlar) {
      if (!isIntersecting) { v.pause(); continue; }
      if (kamHarakat.matches && !v.dataset.bir) continue;
      if (!v.src) v.src = v.dataset.src;
      if (v.dataset.bir) {
        if (kamHarakat.matches) v.addEventListener('loadedmetadata', () => { v.currentTime = v.duration; }, { once: true });
        else if (!v.ended) v.play().catch(() => {});
      } else v.play().catch(() => {});
    }
  }, { threshold: 0.25 });
  $$('video[data-src]').forEach(v => kuzat.observe(v));

  const qayta = $('#yigish-tugma');
  if (qayta) qayta.addEventListener('click', () => {
    const v = $('#yigish-video');
    if (!v.src) v.src = v.dataset.src;
    v.currentTime = 0;
    v.play().catch(() => {});
  });
})();

/* ---------- Chizma ---------- */
(() => {
  const forma = $('#chizma-forma'), taxta = $('#chizma-taxta');
  if (!forma) return;
  let holat = chizmaHolati(new URLSearchParams(location.search));
  let korsatilgan = { ...holat }, ochiq = false, kadr = 0;
  let qolda = new URLSearchParams(location.search).has('s'); // bo'limlar sonini mijoz o'zi tanladimi

  $('#ranglar').append(...Object.entries(RANGLAR).map(([k, r]) => {
    const l = yarat('label', { class: 'rang' }, yarat('input', { type: 'radio', name: 'c', value: k }), yarat('span', { class: 'rang-namuna' }), r.nom);
    $('.rang-namuna', l).style.background = r.f;
    return l;
  }));

  const chiz = () => { taxta.innerHTML = chizmaSvg({ ...korsatilgan, ochiq }); };
  const jonlantir = () => {
    cancelAnimationFrame(kadr);
    const bosh = { ...korsatilgan }, t0 = performance.now();
    if (kamHarakat.matches || bosh.t !== holat.t) { korsatilgan = { ...holat }; return chiz(); }
    const qadam = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / 260)), e = 1 - (1 - p) ** 3;
      korsatilgan = { ...holat };
      for (const k of ['w', 'h', 'd']) korsatilgan[k] = bosh[k] + (holat[k] - bosh[k]) * e;
      chiz();
      if (p < 1) kadr = requestAnimationFrame(qadam);
    };
    kadr = requestAnimationFrame(qadam);
  };

  const formaniTola = () => {
    const T = CHIZMA_TURLARI[holat.t];
    forma.elements.t.value = holat.t;
    forma.elements.c.value = holat.c;
    for (const k of ['w', 'h', 'd']) for (const el of $$(`[data-olcham="${k}"]`, forma)) {
      el.min = T[k][0]; el.max = T[k][1];
      if (el !== document.activeElement || el.type === 'range') el.value = holat[k];
      if (el.type === 'range') el.style.setProperty('--foiz', ((holat[k] - T[k][0]) / (T[k][1] - T[k][0])) * 100 + '%');
    }
    $('#bolim-son').textContent = holat.s;
    $('#bolim-kam').disabled = holat.s <= T.s[0];
    $('#bolim-kop').disabled = holat.s >= T.s[1];
    const { t, w, h, d, s, c } = holat;
    $('#chizma-buyurtma').href = 'buyurtma.html?' + new URLSearchParams({ t, w, h, d, s, c });
  };
  const yangila = () => { formaniTola(); jonlantir(); };

  forma.addEventListener('submit', e => e.preventDefault());
  forma.addEventListener('input', e => {
    const el = e.target, k = el.dataset.olcham;
    if (el.name === 't') {
      const T = CHIZMA_TURLARI[el.value];
      holat = { t: el.value, c: holat.c, w: T.w[2], h: T.h[2], d: T.d[2], s: bolimSoni(el.value, T.w[2]) };
      qolda = false;
    } else if (el.name === 'c') holat.c = el.value;
    else if (k) {
      const n = parseInt(el.value, 10), [min, max] = CHIZMA_TURLARI[holat.t][k];
      if (!Number.isFinite(n) || (el.type === 'number' && (n < min || n > max))) return; // yozib bo'lguncha kutamiz
      holat[k] = n;
      if (k === 'w' && !qolda) holat.s = bolimSoni(holat.t, n);
    } else return;
    yangila();
  });
  forma.addEventListener('change', e => { // chegaradan chiqqan son eng yaqin qiymatga qaytadi
    const k = e.target.dataset.olcham;
    if (!k || e.target.type !== 'number') return;
    const [min, max] = CHIZMA_TURLARI[holat.t][k], n = parseInt(e.target.value, 10);
    holat[k] = Number.isFinite(n) ? sigdir(n, min, max) : holat[k];
    e.target.value = holat[k];
    if (k === 'w' && !qolda) holat.s = bolimSoni(holat.t, holat.w);
    yangila();
  });
  const bolim = f => () => { qolda = true; holat.s = sigdir(holat.s + f, ...CHIZMA_TURLARI[holat.t].s); yangila(); };
  $('#bolim-kam').addEventListener('click', bolim(-1));
  $('#bolim-kop').addEventListener('click', bolim(1));
  $('#ichi').addEventListener('click', e => {
    ochiq = !ochiq;
    e.currentTarget.textContent = ochiq ? 'Eshiklarni yopish' : 'Ichini ko‘rish';
    chiz();
  });
  formaniTola();
  chiz();
})();

/* ---------- Uslublar ---------- */
(() => {
  const joy = $('#uslublar');
  if (!joy) return;
  joy.append(...USLUBLAR.map(u => yarat('a', { class: 'uslub', href: buyurtmaHavolasi('Dizayn uslubi', u.nom, u.rasm) },
    rasmEl(u.rasm, '', null, '(max-width: 860px) 78vw, 55vw'),
    yarat('span', { class: 'uslub-matn' }, yarat('strong', {}, u.nom), yarat('span', {}, u.matn)))));
  joy.scrollLeft = 0;
})();

/* ---------- Katalog ---------- */
(() => {
  const joy = $('#katalog');
  if (!joy) return;
  const filtr = $('#filtr');
  const tugma = (k, nom, son) => yarat('button', { type: 'button', 'data-xona': k }, nom, yarat('span', {}, String(son)));
  filtr.append(tugma('', 'Hammasi', KATALOG.length), ...Object.entries(XONALAR).map(([k, n]) => tugma(k, n, KATALOG.filter(m => m.xona === k).length)));

  const korsat = xona => {
    $$('button', filtr).forEach(b => b.setAttribute('aria-pressed', b.dataset.xona === xona));
    const faol = $('[aria-pressed=true]', filtr);
    filtr.scrollLeft = faol.offsetLeft - (filtr.clientWidth - faol.offsetWidth) / 2;
    $$('.menyu a:not(.tugma)').forEach(a => {
      if (a.getAttribute('href') === 'mahsulot.html' + (xona ? '?xona=' + xona : '')) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    joy.replaceChildren(...KATALOG.filter(m => !xona || m.xona === xona).map(m =>
      yarat('a', { class: 'mahsulot', href: buyurtmaHavolasi(m.nom, XONALAR[m.xona], m.rasm) },
        rasmEl(m.rasm, m.nom, m.b),
        yarat('span', { class: 'mahsulot-nom' }, m.nom),
        yarat('span', { class: 'mahsulot-xona' }, XONALAR[m.xona]))));
  };
  const manzildan = () => {
    const x = new URLSearchParams(location.search).get('xona') || '';
    korsat(Object.hasOwn(XONALAR, x) ? x : '');
  };
  filtr.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    history.replaceState(null, '', b.dataset.xona ? '?xona=' + b.dataset.xona : location.pathname);
    korsat(b.dataset.xona);
  });
  manzildan();
})();

/* ---------- Buyurtma ---------- */
(() => {
  const forma = $('#buyurtma-forma');
  if (!forma) return;
  const p = new URLSearchParams(location.search);
  const chizmadan = p.has('t');
  const qisqa = (k, std) => (p.get(k) || std).slice(0, 80);
  const satrlar = [];
  const korinish = $('#tanlov-korinish');

  if (chizmadan) {
    const h = chizmaHolati(p);
    satrlar.push(['Mebel', CHIZMA_TURLARI[h.t].nom], ['O‘lcham', `${h.w} × ${h.h} × ${h.d} sm`], ['Bo‘limlar', String(h.s)], ['Rang', RANGLAR[h.c].nom]);
    korinish.classList.add('chizmali');
    korinish.innerHTML = chizmaSvg(h);
    $('#tanlov-nom').textContent = `${CHIZMA_TURLARI[h.t].nom}, ${h.w} sm`;
    $('#ozgartir').href = 'index.html?' + new URLSearchParams({ t: h.t, w: h.w, h: h.h, d: h.d, s: h.s, c: h.c }) + '#chizma';
    $('#olcham-maydon').hidden = true;
  } else {
    const tur = qisqa('tur', 'Maxsus buyurtma'), stil = qisqa('stil', ''), rasm = rasmKaliti(p.get('rasm')) || 'kitchen-7';
    satrlar.push(['Mebel', tur]);
    if (stil) satrlar.push([Object.values(XONALAR).includes(stil) ? 'Xona' : 'Uslub', stil]);
    const im = rasmEl(rasm, tur, null, '(max-width: 860px) 100vw, 50vw');
    im.loading = 'eager';
    korinish.append(im);
    $('#tanlov-nom').textContent = USLUBLAR.some(u => u.nom === stil) ? `${stil} uslubi` : tur;
  }
  $('#tanlov-royxat').append(...satrlar.map(([a, b]) => yarat('div', {}, yarat('dt', {}, a), yarat('dd', {}, b))));

  const xabar = () => {
    const f = new FormData(forma), qiymat = k => String(f.get(k) || '').trim();
    const q = satrlar.map(([a, b]) => `${a}: ${b}`);
    if (!chizmadan) {
      const o = [['eni', 'w'], ['bo‘yi', 'h'], ['chuqurligi', 'd']].filter(([, k]) => qiymat(k)).map(([n, k]) => `${n} ${qiymat(k)} sm`);
      if (o.length) q.push('O‘lcham: ' + o.join(', '));
    }
    if (qiymat('telefon')) q.push('Telefon: ' + qiymat('telefon'));
    if (qiymat('izoh')) q.push('Izoh: ' + qiymat('izoh'));
    const ism = qiymat('ism');
    return `Assalomu alaykum!${ism ? ` Ismim ${ism}.` : ''} Saytdan buyurtma bermoqchiman.\n\n${q.join('\n')}\n\nTanlangan dizayn: ${location.href}`;
  };

  forma.addEventListener('submit', e => {
    e.preventDefault();
    window.open(`https://t.me/${TELEGRAM}?text=${encodeURIComponent(xabar())}`, '_blank', 'noopener');
  });

  const xabarnoma = $('#xabarnoma');
  let vaqt;
  $('#nusxa').addEventListener('click', async () => {
    let matn = 'Havola nusxalandi';
    try { await navigator.clipboard.writeText(location.href); }
    catch { matn = 'Nusxalab bo‘lmadi. Havolani manzil satridan oling.'; }
    xabarnoma.textContent = matn;
    xabarnoma.classList.add('korinadi');
    clearTimeout(vaqt);
    vaqt = setTimeout(() => xabarnoma.classList.remove('korinadi'), 3000);
  });
})();
