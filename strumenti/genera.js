/* Rigenera le illustrazioni dell'app:  NODE_PATH=<cartella con playwright> node strumenti/genera.js [solo gli id da rifare, separati da virgola]
   Scrive mealprep/img/ingredienti.webp (tavola unica), mealprep/img/p/<ricetta>.webp e l'indice in mealprep/disegni-indice.js */
const fs=require('fs'),path=require('path'),vm=require('vm');const{chromium}=require('playwright');const X=require('./arte.js'),D=require('./piatti.js'),COL=require('./colazioni.js');
const APP=path.join(__dirname,'../mealprep/'),c={console};vm.createContext(c);vm.runInContext(fs.readFileSync(APP+'data.js','utf8')+';this.o={LIB,DRAW_EXTRA}',c);const{LIB,DRAW_EXTRA}=c.o;
const CELL=184,N=13,PZ=440;fs.mkdirSync(APP+'img/p',{recursive:true});const only=process.argv[2]&&process.argv[2].split(',');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const p=await b.newPage();await p.setContent('<canvas></canvas>');
 const draw=(svgs,cell,cols,q)=>p.evaluate(async({svgs,cell,cols,q})=>{const im=await Promise.all(svgs.map(s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg ',`<svg width="${cell*2}" height="${cell*2}" `))})));
   const cv=document.createElement('canvas');cv.width=cell*Math.min(cols,svgs.length);cv.height=cell*Math.ceil(svgs.length/cols);const x=cv.getContext('2d');x.imageSmoothingQuality='high';im.forEach((i,k)=>x.drawImage(i,(k%cols)*cell,Math.floor(k/cols)*cell,cell,cell));return cv.toDataURL('image/webp',q)},{svgs,cell,cols,q});
 const save=(f,u)=>{const d=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync(f,d);return d.length};
 const ks=Object.keys(X.A);if(!only){const S=ks.map(k=>{X.seed(X.hash(k));return X.svg(k,X.A[k]())});console.log('ingredienti',ks.length,save(APP+'img/ingredienti.webp',await draw(S,CELL,N,.66)))}
 const L=[...LIB.map(r=>[r.id,r.draw||DRAW_EXTRA[r.id],r]),...Object.entries(COL).map(([k,v])=>[k,v,null])].filter(([k,s])=>s&&(!only||only.includes(k)));let tot=0;
 for(const[k,sp,r]of L){X.seed(X.hash(k));const h=r&&['main','side','scorta'].includes(r.role)&&!sp.pieces.some(q=>['leafy','leaf'].includes(q.t))?D.HERB.find(([re])=>r.ing.some(i=>re.test(i.n.toLowerCase()))):null;tot+=save(APP+`img/p/${k}.webp`,await draw([D.svg(k,sp,{herb:h&&[h[1],h[2]]})],PZ,1,.62))}
 console.log('piatti',L.length,tot);
 if(!only)fs.writeFileSync(APP+'disegni-indice.js',`/* Scritto da strumenti/genera.js: non modificare a mano. */\nconst ART_V="${Date.now().toString(36)}",ART_COLS=${N},ART_ROWS=${Math.ceil(ks.length/N)},ART_KEYS=${JSON.stringify(ks)},DISH_ART=new Set(${JSON.stringify(L.map(x=>x[0]))});\n`);
 await b.close()})().catch(e=>{console.error(String(e.stack).slice(0,600));process.exit(1)});
