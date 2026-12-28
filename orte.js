// Orte und Karten: Koordinaten bleiben im Gerätespeicher, geöffnet wird über die Link-Befehle von Guru Maps (gurumaps.app/docs/manual/guru-api)
window.ORTE=(()=>{
const ART={treff:['Treffpunkt der Familie',1],wasser:['Wasserstelle oder Trinkwasserbrunnen',1],klinik:['Krankenhaus',1],apotheke:['Apotheke oder Arztpraxis',1],hilfe:['Notfalltreffpunkt der Gemeinde',1],ziel:['Ausweichziel, falls ihr weg müsst',1],familie:['Verwandte und Freunde'],einkauf:['Einkaufen'],tanken:['Tankstelle'],lager:['Eigenes Lager'],sonst:['Sonstiges']};
const SUCHE=['Trinkwasser','Krankenhaus','Apotheke','Supermarkt','Tankstelle','Toilette','Schutzhütte'];
const ok=(a,b)=>isFinite(a)&&isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180?{lat:+(+a).toFixed(6),lon:+(+b).toFixed(6)}:null;
function pos(s){s=String(s||'').trim();try{s=decodeURIComponent(s)}catch{}let m;
 // Kartenlinks: Zielpunkt vor Kartenausschnitt
 if(/^[a-z]+:/i.test(s)){for(const r of[/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,/[?&](?:q|ll|query|daddr|destination|place|finish|coord|coordinate|center)=(?:loc:)?(-?\d+(?:\.\d+)?),\s*\+?(-?\d+(?:\.\d+)?)/,/^geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i,/@(-?\d+\.\d+),(-?\d+\.\d+)/])if(m=s.match(r)){const p=ok(m[1],m[2]);if(p&&(p.lat||p.lon))return p}
  if(m=s.match(/[?&]mlat=(-?[\d.]+)&mlon=(-?[\d.]+)/)||s.match(/#map=[\d.]+\/(-?[\d.]+)\/(-?[\d.]+)/))return ok(m[1],m[2]);return null}
 const t=s.toUpperCase().replace(/[′’‘´`]/g,"'").replace(/[″“”„]|''/g,'"').replace(/−/g,'-');
 // Grad, Minuten, Sekunden oder Himmelsrichtungen; O und E stehen beide für Ost
 if(/[NSOEW°]/.test(t)){const z='(\\d+(?:[.,]\\d+)?)\\s*°?\\s*(?:(\\d+(?:[.,]\\d+)?)\\s*\'?\\s*(?:(\\d+(?:[.,]\\d+)?)\\s*"?\\s*)?)?',n=x=>x?+x.replace(',','.'):0,w=(g,a,b)=>n(b)<60&&n(a)<60?n(g)+n(a)/60+n(b)/3600:NaN;
  if(m=t.match(new RegExp('^\\s*'+z+'([NS])[\\s,;/]*'+z+'([OEW])\\s*$')))return ok(w(m[1],m[2],m[3])*(m[4]=='S'?-1:1),w(m[5],m[6],m[7])*(m[8]=='W'?-1:1));
  if(m=t.match(new RegExp('^\\s*([NS])\\s*'+z+'[\\s,;/]*([OEW])\\s*'+z+'\\s*$')))return ok(w(m[2],m[3],m[4])*(m[1]=='S'?-1:1),w(m[6],m[7],m[8])*(m[5]=='W'?-1:1));
  if(!(m=t.match(/^(-?\d+(?:[.,]\d+)?)\s*°[\s,;]*(-?\d+(?:[.,]\d+)?)\s*°$/)))return null;return ok(m[1].replace(',','.'),m[2].replace(',','.'))}
 if(m=t.match(/^\(?(-?\d+\.\d+)[\s,;/]+(-?\d+\.\d+)\)?$/)||t.match(/^(-?\d+,\d+)[\s;/]+(-?\d+,\d+)$/)||t.match(/^(-?\d+,\d+), +(-?\d+,\d+)$/))return ok(m[1].replace(',','.'),m[2].replace(',','.'));
 return null}
const R=Math.PI/180;
function weg(a,b){const dl=(b.lon-a.lon)*R,x=Math.sin((b.lat-a.lat)*R/2)**2+Math.cos(a.lat*R)*Math.cos(b.lat*R)*Math.sin(dl/2)**2,km=12742*Math.asin(Math.sqrt(x)),w=(Math.atan2(Math.sin(dl)*Math.cos(b.lat*R),Math.cos(a.lat*R)*Math.sin(b.lat*R)-Math.sin(a.lat*R)*Math.cos(b.lat*R)*Math.cos(dl))/R+360)%360;
 return{km,r:['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten'][Math.round(w/45)%8]}}
const c=o=>o.lat+','+o.lon,L={zeigen:o=>`guru://show?place=${c(o)},16`,fuss:o=>`guru://nav?finish=${c(o)}&mode=pedestrian`,auto:o=>`guru://nav?finish=${c(o)}&mode=auto`,marker:o=>`guru://saveMarker?name=${encodeURIComponent(o.name)}&coord=${c(o)}`,suche:q=>`guru://search?q=${encodeURIComponent(q)}`};
const gut=o=>o&&typeof o=='object'&&typeof o.name=='string'&&o.name.trim()&&/^[\w-]{1,60}$/.test(o.id)&&typeof o.lat=='number'&&typeof o.lon=='number'&&!!ok(o.lat,o.lon);
const rein=o=>({id:o.id,name:o.name.trim().slice(0,80),art:o.art in ART?o.art:'sonst',lat:o.lat,lon:o.lon,note:String(o.note||'').slice(0,200)});
return{ART,SUCHE,pos,weg,L,c,gut,rein}})();
