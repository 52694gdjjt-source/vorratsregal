// Survival-Kochbuch: Grundrezepte und Tagesplan aus dem Bestand. Mengen je Person in Gramm, Wasser in ml.
window.KOCH = (() => {
// Zutat: [Anzeige, Suchmuster im Namen des Bestands]
const ING = {
 hafer: ['Haferflocken', /hafer|musli|muesli|getreideflocken/], brot: ['Brot, Knäckebrot oder Zwieback', /brot|zwieback|cracker|pumpernickel/], nudeln: ['Nudeln', /nudel|spaghetti|penne|fusilli|pasta(?!.*sauce)|makkaroni/], reis: ['Reis', /\breis\b|basmati|langkorn|milchreis/], mehl: ['Mehl', /mehl/], couscous: ['Couscous oder Bulgur', /couscous|bulgur/], kpuree: ['Kartoffelpüree-Pulver', /puree|kartoffelbrei/], kartoffel: ['Kartoffeln', /kartoffel(?!.*(puree|brei|suppe|chips))/],
 tomate: ['Tomaten aus Dose oder Glas', /tomate|passata/], mais: ['Mais', /\bmais\b|gemusemais/], erbsen: ['Erbsen und Möhren', /(?<!kicher)erbse(?!.*(eintopf|suppe))|mohre|karotte/], bohnen: ['Bohnen', /bohne(?!.*(eintopf|suppe|kaffee))/], kicher: ['Kichererbsen', /kichererbse/], linsen: ['Linsen', /linse(?!.*(eintopf|suppe))/], kraut: ['Sauerkraut', /sauerkraut/], rotkohl: ['Rotkohl', /rotkohl|blaukraut/], pilze: ['Pilze', /pilz|champignon/],
 obst: ['Obst aus Dose oder Glas', /pfirsich|ananas|mandarine|apfelmus|birne|kirsche|aprikose|fruchtcocktail|obst/], trocken: ['Trockenobst', /rosine|trockenpflaume|dattel|trockenobst|feige/], nuss: ['Nüsse oder Nussmus', /nuss|nusse|mandel|erdnuss|cashew/],
 milch: ['H-Milch oder Milchpulver', /milch(?!reis)/], kaese: ['Hartkäse', /kase|parmesan/], ei: ['Eier', /\beier?\b/], thunfisch: ['Thunfisch', /thunfisch/], fisch: ['Fischkonserve', /sardine|hering|makrele|fisch(?!.*thun)/], cornedbeef: ['Corned Beef', /corned/], wurst: ['Würstchen oder Dauerwurst', /wurst|wurstchen|salami/], oel: ['Öl oder Streichfett', /\bol\b|rapsol|olivenol|sonnenblumenol|butter(?!.*(keks|erdnuss))|margarine/],
};
const ALT = { obst: ['trocken'], mais: ['erbsen', 'bohnen'], bohnen: ['kicher', 'linsen'], kicher: ['bohnen'], erbsen: ['mais', 'bohnen'], fisch: ['thunfisch'], thunfisch: ['fisch'], cornedbeef: ['wurst'], wurst: ['cornedbeef'], nuss: ['trocken'], trocken: ['nuss', 'obst'] };
// w = Wasser zum Kochen (ml), g = Garzeit auf der Flamme nach dem Aufkochen (Min), r = Ruhezeit eingepackt (Min)
const R = [
 { id: 'overnight', t: 'Haferbrei über Nacht', a: 'f', z: { hafer: 80, milch: 200 }, o: ['trocken', 'nuss', 'obst'], s: ['Haferflocken abends mit Milch verrühren.', 'Abgedeckt kühl stellen, höchstens über Nacht.', 'Morgens Obst oder Nüsse unterrühren.'] },
 { id: 'porridge', t: 'Warmer Haferbrei', a: 'f', z: { hafer: 80 }, w: 250, g: 2, r: 5, o: ['milch', 'trocken', 'nuss'], s: ['Wasser aufkochen, Haferflocken einrühren.', '2 Minuten rühren, Deckel auf und 5 Minuten ziehen lassen.', 'Mit Trockenobst oder Nüssen servieren.'] },
 { id: 'brotnuss', t: 'Brot mit Nussmus und Obst', a: 'f', z: { brot: 100, nuss: 30 }, o: ['obst'], s: ['Brot mit Nussmus bestreichen oder Nüsse dazu essen.', 'Obst abtropfen lassen und dazugeben. Den Saft trinken.'] },
 { id: 'brotkaese', t: 'Brot mit Käse', a: 'fk', z: { brot: 100, kaese: 50 }, o: ['oel', 'mais'], s: ['Käse in Scheiben schneiden und das Brot belegen.', 'Dazu passt Gemüse aus der Dose.'] },
 { id: 'muesli', t: 'Müsli mit Obst und Nüssen', a: 'f', z: { hafer: 70, obst: 120 }, o: ['nuss', 'milch'], s: ['Haferflocken mit Obst und etwas Saft aus der Dose mischen.', '10 Minuten quellen lassen, Nüsse darüber.'] },
 { id: 'pfannkuchen', t: 'Pfannkuchen ohne Ei', a: 'f', z: { mehl: 100, milch: 200, oel: 10 }, g: 9, u: ['Pfanne', 'Pfannenwender'], o: ['obst'], s: ['Mehl und Milch mit einer Prise Salz glatt rühren, 10 Minuten stehen lassen.', 'In wenig Öl dünne Pfannkuchen backen.', 'Mit Obst oder Apfelmus essen.'] },
 { id: 'nudeltomate', t: 'Nudeln mit Tomatensoße', a: 'h', z: { nudeln: 120, tomate: 150 }, w: 400, g: 4, r: 10, o: ['kaese', 'oel', 'mais'], s: ['Nudeln und Tomaten mit dem Wasser in einen Topf geben, aufkochen und 4 Minuten rühren.', 'Deckel auf, Topf in Decken einpacken, 10 Minuten nachgaren.', 'Mit Öl, Salz und Käse abschmecken. Es bleibt kein Kochwasser übrig.'] },
 { id: 'nudelthun', t: 'Nudeln mit Thunfisch und Mais', a: 'h', z: { nudeln: 120, thunfisch: 60, mais: 70 }, w: 380, g: 4, r: 10, o: ['tomate', 'oel'], s: ['Nudeln mit dem Wasser aufkochen, 4 Minuten rühren.', 'Eingepackt 10 Minuten nachgaren.', 'Thunfisch und Mais unterheben.'] },
 { id: 'reisbohne', t: 'Reis mit Bohnen und Tomaten', a: 'h', z: { reis: 90, bohnen: 120, tomate: 120 }, w: 200, g: 4, r: 20, o: ['mais', 'oel'], s: ['Reis mit Wasser und Tomaten aufkochen, 4 Minuten kochen.', 'Deckel auf, eingepackt 20 Minuten nachgaren.', 'Bohnen unterrühren und mit Paprika oder Chili würzen.'] },
 { id: 'reisgemuese', t: 'Gemüsereis', a: 'h', z: { reis: 90, erbsen: 130, oel: 10 }, w: 200, g: 4, r: 20, o: ['ei', 'wurst', 'mais'], s: ['Reis in Öl kurz anrösten, Wasser zugeben, aufkochen, 4 Minuten kochen.', 'Eingepackt 20 Minuten nachgaren.', 'Gemüse unterheben und kurz mitziehen lassen.'] },
 { id: 'linsen', t: 'Linseneintopf', a: 'h', z: { linsen: 80, erbsen: 80 }, w: 400, g: 10, r: 30, o: ['wurst', 'kartoffel', 'tomate'], s: ['Linsen über Nacht einweichen, das spart Brennstoff.', 'Mit frischem Wasser aufkochen, 10 Minuten kochen.', 'Eingepackt 30 Minuten nachgaren. Sind sie noch hart, noch einmal aufkochen.', 'Gemüse und Wurst zugeben, würzen.'] },
 { id: 'kichertopf', t: 'Kichererbsen-Tomaten-Topf', a: 'h', z: { kicher: 150, tomate: 150, oel: 10 }, g: 6, o: ['couscous', 'brot', 'reis'], s: ['Tomaten und Kichererbsen mit Öl erhitzen.', '6 Minuten köcheln, mit Kreuzkümmel oder Curry würzen.', 'Dazu Brot oder Couscous.'] },
 { id: 'couscous', t: 'Couscous mit Gemüse', a: 'h', z: { couscous: 90, kicher: 100, mais: 60 }, w: 130, g: 0, r: 8, o: ['tomate', 'oel'], s: ['Wasser aufkochen, Flamme aus, Couscous einrühren.', 'Zugedeckt 8 Minuten quellen lassen.', 'Gemüse und Öl unterheben. Das ist das sparsamste warme Gericht.'] },
 { id: 'krautkart', t: 'Kartoffeln mit Sauerkraut', a: 'h', z: { kartoffel: 250, kraut: 150 }, w: 150, g: 12, r: 10, o: ['wurst', 'oel'], s: ['Kartoffeln klein würfeln, mit wenig Wasser 12 Minuten garen.', 'Sauerkraut und Wurst dazugeben, eingepackt 10 Minuten ziehen lassen.'] },
 { id: 'pueree', t: 'Kartoffelpüree mit Erbsen und Corned Beef', a: 'h', z: { kpuree: 45, erbsen: 120, cornedbeef: 70 }, w: 250, g: 2, o: ['milch', 'oel'], s: ['Wasser aufkochen, Püreepulver einrühren.', 'Gemüse und Corned Beef kurz erhitzen und dazugeben.'] },
 { id: 'labskaus', t: 'Corned Beef mit Kartoffeln', a: 'h', z: { kartoffel: 250, cornedbeef: 90 }, w: 150, g: 12, r: 8, o: ['fisch', 'ei'], s: ['Kartoffeln klein würfeln und garen, dann zerdrücken.', 'Corned Beef unterrühren und warm ziehen lassen.'] },
 { id: 'milchreis', t: 'Milchreis mit Obst', a: 'hf', z: { reis: 70, milch: 280, obst: 100 }, g: 6, r: 30, s: ['Reis und Milch unter Rühren aufkochen, 6 Minuten leise köcheln.', 'Eingepackt 30 Minuten quellen lassen.', 'Obst dazugeben.'] },
 { id: 'suppe', t: 'Gemüsesuppe mit Nudeln', a: 'h', z: { nudeln: 50, erbsen: 130, tomate: 80 }, w: 350, g: 5, r: 8, o: ['wurst', 'bohnen'], s: ['Wasser mit Brühe aufkochen, Nudeln und Gemüse hinein.', '5 Minuten kochen, eingepackt 8 Minuten ziehen lassen.'] },
 { id: 'fladen', t: 'Fladenbrot aus der Pfanne', a: 'hk', z: { mehl: 130, oel: 10 }, g: 9, u: ['Pfanne'], o: ['kaese', 'bohnen', 'tomate'], s: ['Mehl mit etwa 70 ml Wasser je Person, Salz und Öl verkneten, 15 Minuten ruhen lassen.', 'Dünn ausrollen und ohne Fett je Seite 1 bis 2 Minuten backen.'] },
 { id: 'bohnensalat', t: 'Bohnensalat mit Mais', a: 'k', z: { bohnen: 130, mais: 80, oel: 10 }, o: ['thunfisch', 'brot'], s: ['Bohnen und Mais abtropfen lassen.', 'Mit Öl, Essig, Salz und Pfeffer mischen.'] },
 { id: 'thunbrot', t: 'Brot mit Thunfisch und Mais', a: 'k', z: { brot: 100, thunfisch: 60 }, o: ['mais', 'oel'], s: ['Thunfisch mit Mais und etwas Öl mischen.', 'Auf Brot verteilen.'] },
 { id: 'fischbrot', t: 'Brot mit Fischkonserve', a: 'k', z: { brot: 100, fisch: 60 }, o: ['bohnen'], s: ['Fisch mit der Soße auf das Brot geben.'] },
 { id: 'wurstbrot', t: 'Brot mit Wurst und Sauerkraut', a: 'k', z: { brot: 100, wurst: 60 }, o: ['kraut', 'kaese'], s: ['Brot mit Wurst belegen.', 'Dazu Sauerkraut oder anderes Gemüse aus dem Glas.'] },
 { id: 'kichersalat', t: 'Kichererbsensalat', a: 'k', z: { kicher: 140, tomate: 80, oel: 10 }, o: ['mais', 'brot'], s: ['Kichererbsen und Tomaten abtropfen lassen.', 'Mit Öl und Gewürzen mischen und kurz ziehen lassen.'] },
 { id: 'obstnuss', t: 'Obst mit Nüssen und Haferflocken', a: 'k', z: { obst: 200, nuss: 30 }, o: ['hafer', 'milch'], s: ['Obst mit Saft in Schalen verteilen.', 'Nüsse und Haferflocken darüber.'] },
];
const KEEP = ['Dosenöffner', 'Messer und Brett'];
const nrm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
const keyOf = name => { const n = nrm(name); for (const k in ING) if (ING[k][1].test(n)) return k; return null };
// Gas in Gramm: 18 g je Liter bis zum Kochen (Bergzeit, windstill), dazu Aufheizen der Zutaten und 1,5 g je Minute kleine Flamme (Schätzung)
const gas = (r, p) => { const food = Object.values(r.z).reduce((a, b) => a + b, 0) * p / 1000; return r.w || r.g ? Math.round(18 * ((r.w || 0) * p / 1000 + food * .6) + 1.5 * (r.g || 0)) : 0 };
const tools = r => r.u ? [...r.u, 'Kocher', ...KEEP] : r.w || r.g ? ['Kocher', 'Topf mit Deckel', 'Kochlöffel', ...(r.r ? ['Decke zum Einpacken'] : []), ...KEEP] : ['Schüssel', ...KEEP];
// Tagesplan: verbraucht den Bestand rechnerisch, Ablaufendes zuerst, wechselt die Gerichte ab
function plan(items, p, days, extra = []) {
 const pool = {}, ready = [];
 for (const i of items) { const g = i.qty * i.size; if (!(g > 0)) continue; if (i.cat == 'fertig') { ready.push({ i, g }); continue } const k = keyOf(i.name); if (k) (pool[k] ??= []).push({ i, g }) }
 for (const k in pool) pool[k].sort((a, b) => a.i.left - b.i.left); ready.sort((a, b) => a.i.left - b.i.left);
 const have = k => (pool[k] || []).reduce((s, x) => s + x.g, 0);
 const pick = (k, need) => have(k) >= need * .8 ? k : (ALT[k] || []).find(x => have(x) >= need * .8);
 const take = (k, need) => { for (const x of pool[k]) { const t = Math.min(x.g, need); x.g -= t; need -= t; if (need <= 0) break } };
 const all = [...R, ...extra], last = {}, used = {}, out = [];
 const slot = (a, d) => {
  let best = null;
  if (a == 'h' && ready.length && (d % 3 == 1 || !all.some(r => r.a.includes('h') && Object.keys(r.z).every(k => pick(k, r.z[k] * p))))) {
   const x = ready.find(x => x.g >= 350 * p) ; if (x) { x.g -= 400 * p; return { r: { id: 'fertig', t: x.i.name + ' aufwärmen', a: 'h', z: {}, g: 6, s: ['Doseninhalt im Topf unter Rühren erhitzen, bis er dampft.', 'Nicht in der geschlossenen Dose erhitzen.'] }, ks: {}, gas: Math.round(18 * .4 * p * .8 + 9) } } }
  for (const r of all) { if (!r.a.includes(a)) continue; const ks = {}; let ok = true, soon = 0;
   for (const k in r.z) { const u = pick(k, r.z[k] * p); if (!u || Object.values(ks).includes(u)) { ok = false; break } ks[k] = u; const l = pool[u].find(x => x.g > 0)?.i.left ?? 9999; soon += l < 60 ? 3 : l < 180 ? 1 : 0 }
   if (!ok) continue; const sc = soon - (used[r.id] || 0) * 4 - (last[r.id] != null && d - last[r.id] < 3 ? 8 : 0) + (r.neu ? .5 : 0);
   if (!best || sc > best.sc) best = { r, ks, sc } }
  if (!best) return null;
  for (const k in best.ks) take(best.ks[k], best.r.z[k] * p); last[best.r.id] = d; used[best.r.id] = (used[best.r.id] || 0) + 1;
  return { r: best.r, ks: best.ks, gas: gas(best.r, p) } };
 for (let d = 0; d < days; d++) out.push(['f', 'h', 'k'].map(a => slot(a, d)));
 return out }
// Was fehlt für ein Rezept: Liste der Zutaten, die im Bestand nicht reichen
function missing(items, r, p) { const g = {}; for (const i of items) { const k = keyOf(i.name); if (k) g[k] = (g[k] || 0) + i.qty * i.size } return Object.keys(r.z).filter(k => ![k, ...(ALT[k] || [])].some(x => (g[x] || 0) >= r.z[k] * p * .8)) }
return { ING, R, plan, gas, tools, missing, keyOf, nrm, TAG: 30, KART: 230 };
})();
