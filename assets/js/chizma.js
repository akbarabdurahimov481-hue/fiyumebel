/* ------------------------------------------------------------------
   CHIZMA: mijoz kiritgan o'lcham bo'yicha mebelni SVG da chizadi.
   chizmaSvg(holat) -> SVG matni. Barcha o'lchamlar santimetrda.
------------------------------------------------------------------- */

const CHIZMA_TURLARI = {
  shkaf: { nom: 'Shkaf', w: [80, 500, 240], h: [180, 300, 250], d: [40, 70, 60], s: [1, 8] },
  oshxona: { nom: 'Oshxona', w: [150, 600, 300], h: [200, 280, 230], d: [50, 65, 60], s: [2, 10] },
  tumba: { nom: 'TV tumba', w: [80, 400, 200], h: [30, 120, 50], d: [30, 60, 40], s: [1, 6] },
};

const RANGLAR = {
  grafit: { nom: 'Grafit', f: '#565d60', chiziq: '#24292b' },
  oq: { nom: 'Oq', f: '#f7f7f4', chiziq: '#4b5355' },
  eman: { nom: 'Eman', f: '#cda677', chiziq: '#5a3f22' },
  yongoq: { nom: 'Yong‘oq', f: '#7a4f37', chiziq: '#2f1b10' },
  yashil: { nom: 'To‘q yashil', f: '#2c5a49', chiziq: '#10271f' },
};

const sigdir = (v, min, max) => Math.min(max, Math.max(min, v));

function chizmaHolati(p) {
  const t = Object.hasOwn(CHIZMA_TURLARI, p.get('t')) ? p.get('t') : 'shkaf';
  const c = Object.hasOwn(RANGLAR, p.get('c')) ? p.get('c') : 'grafit';
  const T = CHIZMA_TURLARI[t];
  const son = (k, lim, std) => {
    const n = parseInt(p.get(k), 10);
    return Number.isFinite(n) ? sigdir(n, lim[0], lim[1]) : std;
  };
  const w = son('w', T.w, T.w[2]);
  return { t, c, w, h: son('h', T.h, T.h[2]), d: son('d', T.d, T.d[2]), s: son('s', T.s, bolimSoni(t, w)) };
}

function bolimSoni(t, w) {
  const [min, max] = CHIZMA_TURLARI[t].s;
  return sigdir(Math.round(w / (t === 'tumba' ? 65 : 55)), min, max);
}

/* '#rrggbb' rangni k marta yoritadi (k > 1) yoki to'qlashtiradi (k < 1) */
function tus(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(sigdir(v * k, 0, 255))).join() + ')';
}

function chizmaSvg({ t, w, h, d, s, c, ochiq }) {
  const VW = 720, VH = 540, chap = 78, ong = 56, tepa = 40, past = 74;
  const R = RANGLAR[c], st = R.chiziq;
  const og = 0.42; // chuqurlik qiyaligi
  const k = Math.min((VW - chap - ong) / (w + d * og), (VH - tepa - past) / (h + d * og));
  const W = w * k, H = h * k, dx = d * og * k, dy = d * og * k;
  const x0 = chap + (VW - chap - ong - W - dx) / 2;
  const y1 = VH - past, y0 = y1 - H;
  const sw = W / s;
  const o = [];

  const rect = (x, y, a, b, f, extra = '') =>
    o.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, a).toFixed(1)}" height="${Math.max(0, b).toFixed(1)}" fill="${f}" stroke="${st}" ${extra}/>`);
  const line = (a, b, e, f, cls = '') => o.push(`<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${e.toFixed(1)}" y2="${f.toFixed(1)}" stroke="${st}" class="${cls}"/>`);
  const poly = (pts, f) => o.push(`<polygon points="${pts.map(p => p.map(n => n.toFixed(1)).join()).join(' ')}" fill="${f}" stroke="${st}"/>`);
  const quti = (x, y, a, b, q, ust = R.f) => { // old yuzasiz hajm: usti va yon tomoni
    const ex = dx * q, ey = dy * q;
    poly([[x, y], [x + ex, y - ey], [x + a + ex, y - ey], [x + a, y]], tus(ust, 1.12));
    poly([[x + a, y], [x + a + ex, y - ey], [x + a + ex, y + b - ey], [x + a, y + b]], tus(ust, 0.76));
  };
  const ich = '#e6e2d8';
  const tutqich = (x, y, b) => o.push(`<rect x="${(x - 1.6).toFixed(1)}" y="${y.toFixed(1)}" width="3.2" height="${b.toFixed(1)}" rx="1.6" fill="${st}"/>`);
  const tutqichY = (x, y, a) => o.push(`<rect x="${x.toFixed(1)}" y="${(y - 1.6).toFixed(1)}" width="${a.toFixed(1)}" height="3.2" rx="1.6" fill="${st}"/>`);
  const eshik = (i, x, y, b) => {
    rect(x, y, sw, b, R.f);
    const juft = i % 2 === 0 && i < s - 1;
    const uz = Math.min(b * 0.3, 90);
    tutqich(juft ? x + sw - 8 : x + 8, y + b / 2 - uz / 2, uz);
  };
  const javon = (x, y, b, n) => { rect(x, y, sw, b, ich); for (let j = 1; j < n; j++) line(x, y + (b * j) / n, x + sw, y + (b * j) / n); };
  const tortma = (x, y, b, n) => { for (let j = 0; j < n; j++) { rect(x, y + (b * j) / n, sw, b / n, R.f); tutqichY(x + sw * 0.3, y + (b * j) / n + Math.min(10, (b / n) * 0.3), sw * 0.4); } };

  if (t === 'shkaf') {
    const sok = 8 * k, B = H - sok;
    quti(x0, y0, W, H, 1);
    rect(x0, y0 + B, W, sok, tus(R.f, 0.6));
    for (let i = 0; i < s; i++) {
      const x = x0 + i * sw;
      if (!ochiq) { eshik(i, x, y0, B); continue; }
      if (i % 2) javon(x, y0, B, 6);
      else { // kiyim ilgich, tepada javon, pastda tortmalar
        rect(x, y0, sw, B, ich);
        const j = y0 + B * 0.16, r = j + B * 0.05, q = B * 0.2;
        line(x, j, x + sw, j);
        line(x + 3, r, x + sw - 3, r, 'qalin');
        const n = Math.max(2, Math.floor(sw / 13));
        for (let g = 1; g < n; g++) {
          const gx = x + (sw * g) / n, gl = B * (0.3 + 0.07 * ((g * 7) % 3));
          o.push(`<path d="M${gx.toFixed(1)} ${r.toFixed(1)}v6l-5 5v${gl.toFixed(1)}h10v-${gl.toFixed(1)}l-5-5" fill="${g % 3 ? '#fff' : '#d5dad7'}" stroke="${st}"/>`);
        }
        tortma(x, y0 + B - q, q, 2);
      }
    }
  } else if (t === 'tumba') {
    const oy = Math.min(8, h * 0.15) * k, B = H - oy;
    quti(x0, y0, W, B, 1);
    [x0 + 8, x0 + W - 14].forEach(x => rect(x, y0 + B, 6, oy, st));
    for (let i = 0; i < s; i++) {
      const x = x0 + i * sw;
      if (ochiq) javon(x, y0, B, h > 70 ? 3 : 2);
      else if (h > 45) tortma(x, y0, B, h > 80 ? 3 : 2);
      else tortma(x, y0, B, 1);
    }
  } else {
    const pol = 90 * k, sok = 10 * k, ust = 4 * k, yuq = (h - 150) * k;
    const yp = y1 - pol;
    // devor
    o.push(`<rect x="${(x0 + dx).toFixed(1)}" y="${(y0 - dy).toFixed(1)}" width="${W.toFixed(1)}" height="${(H).toFixed(1)}" fill="#e3e6e3"/>`);
    // yuqori shkaflar (chuqurligi kamroq, devorga yopishgan)
    const q = 0.55, ux = x0 + dx * (1 - q), uy = y0 - dy * (1 - q);
    o.push(`<path class="olcham uzuq" d="M${(x0 - 8).toFixed(1)} ${y0.toFixed(1)}H${x0.toFixed(1)}L${ux.toFixed(1)} ${uy.toFixed(1)}"/>`);
    quti(ux, uy, W, yuq, q);
    for (let i = 0; i < s; i++) ochiq ? javon(ux + i * sw, uy, yuq, 3) : eshik(i, ux + i * sw, uy, yuq);
    // pastki shkaflar
    quti(x0, yp, W, pol, 1);
    poly([[x0, yp], [x0 + dx, yp - dy], [x0 + W + dx, yp - dy], [x0 + W, yp]], '#d9dcda');
    // plita va rakovina stoleshnikada
    const nuqta = (fx, fy) => [x0 + fx + dx * fy, yp - dy * fy];
    const plita = Math.min(1, s - 1) * sw, rak = (s - 1) * sw;
    poly([nuqta(plita + sw * 0.1, 0.2), nuqta(plita + sw * 0.1, 0.8), nuqta(plita + sw * 0.9, 0.8), nuqta(plita + sw * 0.9, 0.2)], '#24292b');
    if (s > 2) {
      poly([nuqta(rak + sw * 0.15, 0.25), nuqta(rak + sw * 0.15, 0.75), nuqta(rak + sw * 0.8, 0.75), nuqta(rak + sw * 0.8, 0.25)], '#a9b0ae');
      const [mx, my] = nuqta(rak + sw * 0.45, 0.85);
      o.push(`<path d="M${mx.toFixed(1)} ${my.toFixed(1)}v${(-24 * k).toFixed(1)}q0 ${(-7 * k).toFixed(1)} ${(-9 * k).toFixed(1)} ${(-6 * k).toFixed(1)}" fill="none" stroke="${st}" class="qalin"/>`);
    }
    rect(x0, yp, W, ust, '#eceeec');
    rect(x0, y1 - sok, W, sok, tus(R.f, 0.6));
    const B = pol - ust - sok;
    for (let i = 0; i < s; i++) {
      const x = x0 + i * sw, y = yp + ust;
      if (ochiq) javon(x, y, B, 3);
      else if (i === 1 || (s > 5 && i === 4)) tortma(x, y, B, 3);
      else eshik(i, x, y, B);
    }
  }

  // o'lcham chiziqlari
  const P = 'class="olcham"';
  const yw = y1 + 32, xh = x0 - 30;
  const belgi = (x, y) => `<path ${P} d="M${(x - 5).toFixed(1)} ${(y + 5).toFixed(1)}l10-10"/>`;
  o.push(
    `<path ${P} d="M${x0.toFixed(1)} ${y1 + 8}V${yw + 8}M${(x0 + W).toFixed(1)} ${y1 + 8}V${yw + 8}M${(x0 - 8).toFixed(1)} ${yw}H${(x0 + W + 8).toFixed(1)}"/>`,
    belgi(x0, yw), belgi(x0 + W, yw),
    `<path ${P} d="M${(x0 - 8).toFixed(1)} ${y0.toFixed(1)}H${(xh - 8).toFixed(1)}M${(x0 - 8).toFixed(1)} ${y1}H${(xh - 8).toFixed(1)}M${xh.toFixed(1)} ${(y0 - 8).toFixed(1)}V${y1 + 8}"/>`,
    belgi(xh, y0), belgi(xh, y1),
    `<text x="${(x0 + W / 2).toFixed(1)}" y="${yw + 27}" text-anchor="middle">${Math.round(w)} sm</text>`,
    `<text transform="translate(${(xh - 12).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">${Math.round(h)} sm</text>`,
    `<path ${P} d="M${(x0 + W + 9).toFixed(1)} ${y1}L${(x0 + W + dx + 9).toFixed(1)} ${(y1 - dy).toFixed(1)}"/>`,
    `<text x="${(x0 + W + dx / 2 + 14).toFixed(1)}" y="${(y1 - dy / 2 + 22).toFixed(1)}" class="kichik">${Math.round(d)}</text>`,
  );
  const T = CHIZMA_TURLARI[t].nom;
  return `<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${T} chizmasi: eni ${Math.round(w)}, balandligi ${Math.round(h)}, chuqurligi ${Math.round(d)} santimetr" class="chizma-svg">${o.join('')}</svg>`;
}
