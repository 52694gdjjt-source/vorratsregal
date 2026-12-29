// Abgleich zweier Geräte ohne Server: jede Änderung trägt Zeit und Gerät, Mengen werden je Gerät gezählt, damit gleichzeitiges Verbrauchen und Einkaufen nicht verloren geht
window.ABGL=(()=>{
const r2=n=>Math.round(n*100)/100,n0=v=>{v=+v;return isFinite(v)?v:0};
const mm=i=>i.m||{0:[n0(i.qty),0]},roh=m=>r2(Object.values(m).reduce((s,x)=>s+x[0],0));
// alt: bisheriger Eintrag, neu: gewünschter Inhalt mit sichtbarer Menge
function stempel(alt,neu,dev,now,nach=0){const ts=Math.max(now,(alt?.ts||0)+1,nach+1),m={...(alt?mm(alt):neu.m||{})},s=roh(m),q=Math.max(0,n0(neu.qty));
 if(q!==Math.max(0,s))m[dev]=[r2((m[dev]?.[0]||0)+q-s),Math.max(ts,(m[dev]?.[1]||0)+1)];return{...neu,qty:q,m,ts,by:dev}}
const wt=w=>Array.isArray(w)?n0(w[0]):0;
function eins(a,b){if(!a||!b)return a||b;const ta=a.ts||0,tb=b.ts||0,neu=tb>ta||tb==ta&&JSON.stringify([b.name,b.mhd,b.ort,b.lat,b.lon,b.note])>JSON.stringify([a.name,a.mhd,a.ort,a.lat,a.lon,a.note])?b:a;return neu}
function menge(a,b){const x=mm(a),y=mm(b),m={...x};for(const k in y)if(!m[k]||y[k][1]>m[k][1]||y[k][1]==m[k][1]&&y[k][0]>m[k][0])m[k]=y[k];return m}
const kern=i=>{const{m,ts,by,...o}=i;return JSON.stringify(Object.entries(o).sort())};
// a und b: {items:Map,orte:[],cfg:{},weg:{},kb:{}}. Ergebnis ist unabhängig von Reihenfolge und Wiederholung
function mischen(a,b){const weg={...a.weg};for(const k in b.weg)if(wt(b.weg[k])>wt(weg[k]))weg[k]=b.weg[k];
 const z={neu:[],anders:[],fort:[]},items=new Map,lebt=(k,x)=>!(wt(weg[k])>(x.ts||0));
 for(const id of new Set([...a.items.keys(),...b.items.keys()])){const x=a.items.get(id),y=b.items.get(id);let o=eins(x,y);if(x&&y){const m=menge(x,y);o={...o,m,qty:Math.max(0,roh(m))}}
  if(!lebt(id,o)){if(x)z.fort.push(x.name);continue}items.set(id,o);if(!x)z.neu.push(o.name);else if(kern(o)!=kern(x))z.anders.push(o.name)}
 const orte=[],ai=new Map(a.orte.map(o=>[o.id,o])),bi=new Map(b.orte.map(o=>[o.id,o]));
 for(const id of new Set([...ai.keys(),...bi.keys()])){const x=ai.get(id),o=eins(x,bi.get(id));if(!lebt(id,o)){if(x)z.fort.push(x.name);continue}orte.push(o);if(!x)z.neu.push(o.name);else if(kern(o)!=kern(x))z.anders.push(o.name)}
 const cfg=(b.cfg?.ts||0)>(a.cfg?.ts||0)||!Object.keys(a.cfg||{}).length?{...b.cfg}:{...a.cfg},cn=c=>JSON.stringify([c?.persons||3,c?.days||3,Object.entries(c?.target||{}).sort()]);if(cn(cfg)!=cn(a.cfg))z.anders.push('Personen, Ziel oder Bedarf');
 return{items,orte,cfg,weg,z}}
// Fremde Datei prüfen und auf bekannte Felder kürzen
function lesen(j,now){const zeit=t=>Math.min(Math.max(0,n0(t)),now+864e5),id=x=>/^[\w-]{1,60}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),items=new Map;
 for(const e of Array.isArray(j.items)?j.items:[]){if(!Array.isArray(e))continue;const[k,o]=e;if(!id(k)||!o||typeof o!='object'||typeof o.name!='string'||!o.name)continue;const c={};for(const f of['name','cat','qty','unit','size','kcal','mhd','ok','ort','min','need','at','vb'])if(['string','number'].includes(typeof o[f]))c[f]=typeof o[f]=='string'?o[f].slice(0,200):o[f];
  c.qty=Math.max(0,n0(c.qty));if(o.ts)c.ts=zeit(o.ts);if(id(o.by))c.by=o.by;if(o.m&&typeof o.m=='object'){const m={};for(const d in o.m)if(id(d)&&Array.isArray(o.m[d])&&isFinite(o.m[d][0])&&Math.abs(o.m[d][0])<1e7)m[d]=[r2(n0(o.m[d][0])),zeit(o.m[d][1])];if(Object.keys(m).length){c.m=m;c.qty=Math.max(0,roh(m))}}items.set(k,c)}
 const weg={};if(j.weg&&typeof j.weg=='object')for(const k in j.weg)if(id(k)&&wt(j.weg[k]))weg[k]=[zeit(j.weg[k][0]),id(j.weg[k][1])?j.weg[k][1]:''];
 const orte=(Array.isArray(j.orte)?j.orte:[]).filter(ORTE.gut).slice(0,500).map(o=>({...ORTE.rein(o),...(o.ts?{ts:zeit(o.ts)}:{}),...(id(o.by)?{by:o.by}:{})}));
 const cfg={},g=j.cfg;if(g&&typeof g=='object'){if(n0(g.persons)>0)cfg.persons=Math.min(30,Math.round(g.persons));if(n0(g.days)>0)cfg.days=Math.min(90,Math.round(g.days));if(g.target&&typeof g.target=='object'){cfg.target={};for(const k in g.target)if(id(k)&&n0(g.target[k])>=0)cfg.target[k]=n0(g.target[k])}if(g.ts)cfg.ts=zeit(g.ts)}
 return{items,orte,cfg,weg}}
const offen=(s,dev,seit)=>[...s.items.values(),...s.orte].filter(o=>o.by==dev&&o.ts>seit).length+Object.values(s.weg).filter(w=>w[1]==dev&&w[0]>seit).length+(s.cfg.by==dev&&s.cfg.ts>seit?1:0);
return{stempel,mischen,lesen,offen}})();
