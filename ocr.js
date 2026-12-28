// Texterkennung auf dem Gerät (nur Offline-Fassung) und Datumserkennung für das MHD
window.SCAN = (() => {
const MON = { jan: 1, feb: 2, mar: 3, mrz: 3, maer: 3, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dez: 12, dec: 12 };
// Findet das wahrscheinlichste Haltbarkeitsdatum in freiem Text. Ergebnis: {mhd:'YYYY-MM-DD', monat:bool} oder null
function datum(text, heute = new Date) {
 let t = ' ' + String(text || '').toLowerCase().replace(/ä/g, 'ae').replace(/[|]/g, '1') + ' ';
 t = t.replace(/(?<=[\d.\/-])[o°]|[o°](?=[\d][\d.\/-])/g, '0').replace(/(?<=\d)[il](?=[\d.\/ -])|(?<=[.\/-])[il](?=\d)/g, '1').replace(/(?<=\d)s(?![a-z])|(?<=[.\/-])s(?=\d)/g, '5').replace(/(?<=\d)b(?![a-z])/g, '8').replace(/,/g, '.');
 const hits = [], y0 = heute.getFullYear();
 const yr = y => { y = +y; return y < 100 ? 2000 + y : y };
 const add = (d, m, y, at, mon) => { y = yr(y); m = +m; if (m < 1 || m > 12 || y < y0 - 6 || y > y0 + 30) return false; const last = new Date(y, m, 0).getDate(); d = mon ? last : +d; if (d < 1 || d > last) return false; const vor = t.slice(Math.max(0, at - 45), at); hits.push({ v: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, mon, s: (/haltbar|mhd|bis|best|before|exp|verbrauch/.test(vor) ? 2 : 0) - (/herstell|produziert|prod\b|abgef|verpackt am/.test(vor) ? 3 : 0) + (mon ? 0 : .5) }); return true };
 const cut = (re, f) => { t = t.replace(re, (...a) => { const at = a[a.length - 2]; return f(a, at) ? ' '.repeat(a[0].length) : a[0] }) };
 cut(/(?<!\d)(20\d\d)[.\/-](\d\d?)[.\/-](\d\d?)(?!\d)/g, (a, at) => add(a[3], a[2], a[1], at));
 cut(/(?<!\d)(\d\d?) ?[.\/-] ?(\d\d?) ?[.\/-] ?(20\d\d|\d\d)(?!\d)/g, (a, at) => add(a[1], a[2], a[3], at));
 cut(/(?<![\d.])(\d\d) (\d\d) (20\d\d|\d\d)(?!\d)/g, (a, at) => add(a[1], a[2], a[3], at));
 cut(/(?<!\d)(\d\d?)?[. ]*(?<![a-z])(jan|feb|maer|mar|mrz|apr|mai|may|jun|jul|aug|sep|okt|oct|nov|dez|dec)[a-z]*[. ]*(20\d\d|\d\d)(?!\d)/g, (a, at) => add(a[1], MON[a[2]], a[3], at, !a[1]));
 cut(/(?<![\d.])(\d\d?) ?[.\/-] ?(20\d\d)(?!\d)/g, (a, at) => add(0, a[1], a[2], at, true));
 cut(/(?<![\d.\/-])(\d\d)[\/.](\d\d)(?![\d.\/%]| ?(g|ml|l|kg|kcal|kj|€)\b)/g, (a, at) => +a[2] >= y0 % 100 && add(0, a[1], a[2], at, true));
 if (!hits.length) return null; hits.sort((a, b) => b.s - a.s || (a.v < b.v ? 1 : -1)); return { mhd: hits[0].v, monat: !!hits[0].mon } }
// Menge und Energie aus dem Etikett
function menge(text) { const t = String(text).toLowerCase().replace(/(\d),(\d)/g, '$1.$2'), o = {}, z = m => m && (/^kg|^l/.test(m[2]) ? m[1] * 1000 : /^cl/.test(m[2]) ? m[1] * 10 : +m[1]);
 const u = '(\\d+(?:\\.\\d+)?) ?(kg|g|ml|cl|l)\\b'; o.gramm = z(t.match(new RegExp('abtropf\\D{0,20}' + u))) || z([...t.matchAll(new RegExp(u, 'g'))].filter(m => ![1, 100].includes(+m[1]) || /^kg|^l/.test(m[2])).sort((a, b) => z(b) - z(a)).find(m => z(m) >= 40 && z(m) <= 20000)) || null;
 const k = t.match(/(\d{2,3}) ?kcal/); o.kcal100 = k ? +k[1] : null; return o }
let W = null;
async function worker() { if (W) return W; if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'ocr/tesseract.min.js'; s.onload = ok; s.onerror = no; document.head.append(s) }); const b = new URL('ocr/', location.href).href; W = await window.Tesseract.createWorker('deu', 1, { workerPath: b + 'worker.min.js', corePath: b + 'tesseract-core-simd-lstm.wasm.js', langPath: b, gzip: true, workerBlobURL: false, cacheMethod: 'none' }); return W }
// Bildfassungen: 0 grau und gespreizt, 1 weichgezeichnet und schwarzweiß (verbindet Punktmatrix), 2 wie 1 invertiert
function bild(src, art, breit, anteil) { const f = Math.min(breit / src.width, 3), c = document.createElement('canvas'); c.width = Math.round(src.width * f); c.height = Math.round(src.height * f); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), p = d.data, n = c.width * c.height, W = c.width, H = c.height; let g = new Float32Array(n);
 for (let i = 0; i < n; i++) g[i] = .3 * p[i * 4] + .59 * p[i * 4 + 1] + .11 * p[i * 4 + 2];
 if (art) { const box = (a, r) => { const S = new Float64Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += a[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + s } } const o = new Float32Array(n); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(W, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(H, y + r + 1); o[y * W + x] = (S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0)) } return o };
  const k = Math.max(2, Math.round(W / anteil)); g = box(box(g, k), k); const m = box(g, Math.round(W / 22)); for (let i = 0; i < n; i++) { const v = art == 2 ? g[i] - m[i] : m[i] - g[i]; g[i] = v > 6 ? 0 : 255 } }
 else { let lo = 255, hi = 0; const h = new Uint32Array(256); for (const v of g) h[v | 0]++; let s = 0; for (let i = 0; i < 256; i++) { s += h[i]; if (s < n * .02) lo = i; if (s < n * .98) hi = i } for (let i = 0; i < n; i++) g[i] = Math.max(0, Math.min(255, (g[i] - lo) * 255 / Math.max(20, hi - lo))) }
 for (let i = 0; i < n; i++) p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = g[i]; x.putImageData(d, 0, 0); return c }
async function lesen(file, only, melde = () => {}, stop = () => false) {
 const img = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw { code: 'image_rejected' } }), w = await worker(); let text = '', mhd = null, kopf = ''; const st = {};
 // [Fassung, Breite, Weichzeichner als Anteil der Breite, Seitenmodus]; ein Datum gilt erst, wenn zwei Durchgänge übereinstimmen
 const runs = [...(only ? [] : [[0, 1700, 0, '11']]), [0, 1200, 0, only ? '6' : '11'], [1, 1000, 200, '6'], [1, 1000, 420, '6'], [1, 1000, 130, '6'], ...(only ? [[2, 1000, 420, '6']] : [])];
 for (let i = 0; i < runs.length && !mhd; i++) { if (stop()) throw { code: 'cancelled' }; melde(i + 1, runs.length); const [a, b, k, psm] = runs[i]; await w.setParameters({ tessedit_pageseg_mode: psm, user_defined_dpi: '200' }); const r = await w.recognize(bild(img, a, b, k), {}, { text: true, blocks: !only && !i }); text += '\n' + r.data.text; const d = datum(r.data.text)?.mhd; if (d && (st[d] = (st[d] || 0) + 1) > 1) mhd = d;
  if (!i && !only) { const L = (r.data.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines)).filter(l => l.confidence > 55 && /[a-zäöü]{3}/i.test(l.text)).sort((a, b) => (b.bbox.y1 - b.bbox.y0) - (a.bbox.y1 - a.bbox.y0)); kopf = (L[0]?.text || '').trim().replace(/[^\p{L}\d &.'-]/gu, '').trim() } }
 return { text, kopf, mhd, vielleicht: mhd ? [] : Object.keys(st).slice(0, 3), verbrauch: /zu verbrauchen/i.test(text), ...(only ? {} : menge(text)) } }
return { datum, menge, lesen };
})();
