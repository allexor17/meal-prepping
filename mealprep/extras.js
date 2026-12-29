/* ============ GUIDA FRIGO ============ */
const THINK=[
  {q:"Perché il merluzzo cotto dura 2 giorni e il dahl 4?",hint:"Dove vive un merluzzo, e a che temperatura sono abituati i suoi batteri?",
   a:["I batteri tipici del pesce (<i>Shewanella</i>, <i>Pseudomonas</i>) sono psicrotrofi: vengono da acque fredde e crescono anche a 4 °C. Trasformano l'ossido di trimetilammina nell'odore di pesce vecchio.","<A>Per un batterio del manzo il frigo è un inverno siberiano. Per un batterio del merluzzo è casa: rallenta, ma continua a lavorare.","Per questo il pesce si mangia a inizio settimana e le preparazioni di pesce per dopo passano dal freezer."]},
  {q:"Perché non posso mettere la pentola calda in frigo così com'è?",hint:"Da dove esce il calore, e quanta strada deve fare quello del centro?",
   a:["Il calore esce dalla superficie, e una pentola piena ne ha poca rispetto al volume. Il centro resta per ore tra 5 e 60 °C, e intanto scalda il resto del frigo.","<A>È l'uscita da uno stadio: con una sola porta la folla ci mette ore. I contenitori bassi sono dieci porte aperte.","Le spore sopravvissute alla cottura germinano proprio durante un raffreddamento lento."]},
  {q:"Perché il riso cotto è più rischioso del farro, e perché riscaldarlo bene non basta?",hint:"Differenza tra uccidere un batterio e distruggere ciò che ha già prodotto.",
   a:["Le spore di <i>Bacillus cereus</i> resistono alla bollitura; se il riso resta tiepido germinano e producono cereulide, una tossina termostabile. Riscaldare uccide i batteri, la tossina resta.","<A>Come il sale sciolto nell'acqua: puoi farla bollire quanto vuoi, il sale non se ne va. La prevenzione sta nel raffreddamento.","Il farro non è a rischio zero, ma è molto meno documentato. Regole uguali per tutti i cereali."]},
  {q:"Il freezer uccide i batteri?",hint:"Cosa succede a un film quando premi pausa?",
   a:["No, li mette in pausa: a −18 °C non si moltiplicano, allo scongelamento ripartono.","<A>È il tasto pausa, non lo stop. Si congela il cibo appena raffreddato, non quello che è già stato tre giorni in frigo.","I mesi del freezer riguardano soprattutto la qualità, non la sicurezza."]},
  {q:"Perché si scongela in frigo e non sul piano della cucina?",hint:"Quale parte di un blocco congelato si scongela per prima?",
   a:["La superficie si scongela ore prima del centro: sul bancone passa ore a 20 °C mentre il cuore è ancora ghiacciato.","In frigo la superficie non supera i 4 °C. Per questo l'app ti segna le sere di trasloco."]},
  {q:"Perché la frittata non va in freezer ma il dahl sì?",hint:"Cosa fa l'acqua quando diventa ghiaccio dentro una rete di proteine?",
   a:["I cristalli di ghiaccio lacerano la rete di proteine dell'uovo cotto e allo scongelamento l'acqua esce (sineresi): gommosa e acquosa.","Il dahl è già una crema: se la struttura cambia un po', non te ne accorgi."]}
];
function cssv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}
function renderGuide(){
  const P=S.profile,gp=document.getElementById("guideProt"),gm=document.getElementById("guideMilk");
  if(P&&gp){const nm=showNums(),pin=/^(8|11)/.test(String(PROT_MIN))?"gli":"i";
    gp.innerHTML=`La giornata ha ${P.meals==="pc"?"pranzo e cena":P.meals==="p"?"il pranzo":"la cena"} (piatto principale${P.carbs==="keto"?"":", base di cereale"}, contorno, eventuale sugo dalle scorte)${P.snacks!==false?", una colazione e uno spuntino":""}. ${nm?`L'obiettivo è ${KCAL_TARGET} kcal e ${PROT_MIN}–${PROT_MAX} g di proteine al giorno${CARB_MAX?`, con al massimo ${CARB_MAX} g di carboidrati`:""}.`:"I numeri restano nascosti, ma l'app li usa per bilanciare le giornate."} Le porzioni di partenza sono pensate per circa 1800 kcal (55 g di cereale a crudo a pasto); per te il piatto principale vale ×${String(PF.fm).replace(".",",")}${PF.fb?` e il cereale ×${String(PF.fb).replace(".",",")}`:" e il cereale non c'è"}: si scalano separatamente, come blocchi, così si regolano insieme calorie e proteine. I valori sono stime da tabelle di composizione degli alimenti, con un margine di circa ±10%, e includono l'olio di cottura. L'olio a crudo aggiunto a tavola invece no: ogni cucchiaino vale circa 45 kcal.${CARB_MAX?" I carboidrati sono quelli «disponibili» delle tabelle CREA: la fibra non è contata.":""} Se un giorno resta sotto ${nm?`${pin} ${PROT_MIN} g`:"il tuo obiettivo di proteine"}, l'app aggiunge al pasto più povero un'aggiunta proteica adatta al tuo profilo.`}
  if(P&&gm)gm.hidden=pfDiet(P).no.includes("latte")||(P.allergies||[]).includes("latte");
  document.getElementById("think").innerHTML=THINK.map(t=>`<details class="q"><summary>${t.q}</summary><p class="hint">Spunto: ${t.hint}</p><div class="ans">${t.a.map(x=>x.startsWith("<A>")?`<p class="analogy">${x.slice(3)}</p>`:`<p>${x}</p>`).join("")}</div></details>`).join("");
  const s=document.getElementById("coolChart");
  const ink=cssv("--ink"),ink3=cssv("--ink-3"),line=cssv("--line"),dang=cssv("--danger"),ds=cssv("--danger-soft"),fr=cssv("--fridge"),acc=cssv("--accent");
  const X0=48,X1=700,Y0=250,Y1=20,T=8,x=h=>X0+(h/T)*(X1-X0),y=t=>Y0-(t/100)*(Y0-Y1);
  const curve=k=>{let p="";for(let h=0;h<=T;h+=.1){const t=4+91*Math.exp(-k*h);p+=(h?"L":"M")+x(h).toFixed(1)+","+y(t).toFixed(1)}return p};
  const kB=.42,kS=2.3,cs=Math.log(91)/kS;
  let g=`<rect x="${X0}" y="${y(60)}" width="${X1-X0}" height="${y(5)-y(60)}" fill="${ds}"/><text x="${X1-6}" y="${y(60)+16}" text-anchor="end" font-size="12" fill="${dang}" font-family="Lato,sans-serif">zona di pericolo 5–60 °C</text>`;
  [0,20,40,60,80,100].forEach(t=>g+=`<line x1="${X0}" x2="${X1}" y1="${y(t)}" y2="${y(t)}" stroke="${line}"/><text x="${X0-8}" y="${y(t)+4}" text-anchor="end" font-size="11" fill="${ink3}" font-family="Lato,sans-serif">${t}°</text>`);
  for(let h=0;h<=T;h++)g+=`<text x="${x(h)}" y="${Y0+18}" text-anchor="middle" font-size="11" fill="${ink3}" font-family="Lato,sans-serif">${h}h</text>`;
  g+=`<path d="${curve(kB)}" fill="none" stroke="${dang}" stroke-width="3"/><path d="${curve(kS)}" fill="none" stroke="${fr}" stroke-width="3"/>`;
  g+=`<circle cx="${x(cs)}" cy="${y(5)}" r="5" fill="${fr}"/><text x="${x(cs)+10}" y="${y(5)-10}" font-size="13" fill="${fr}" font-weight="700" font-family="Lato,sans-serif">contenitori bassi: sotto i 5° in ~2 h</text>`;
  g+=`<text x="${x(3.2)}" y="${y(4+91*Math.exp(-kB*3.2))-10}" font-size="13" fill="${dang}" font-weight="700" font-family="Lato,sans-serif">pentola piena: tiepida dopo 6 h</text>`;
  g+=`<line x1="${x(2)}" x2="${x(2)}" y1="${Y1}" y2="${Y0}" stroke="${acc}" stroke-dasharray="4 4"/><text x="${x(2)+6}" y="${Y1+12}" font-size="11" fill="${acc}" font-family="Lato,sans-serif">limite 2 h</text><line x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}" stroke="${ink}" stroke-width="1.5"/>`;
  s.innerHTML=g;
}

/* ============ ILLUSTRATIONS ============ */
function rng(seed){let s=Math.abs(seed)%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647}
const drawCanvases=()=>{};
let rsz;window.addEventListener("resize",()=>{clearTimeout(rsz);rsz=setTimeout(()=>{if(view==="guida")renderGuide()},150)});

/* ============ AVVIO ============ */
/* A chi usava Schiscia da prima dei profili (lei) la cucina per due si accende da sola dal lunedì dopo, una volta:
   la settimana in corso resta com'è. Agli altri si propone soltanto. */
function seedDuo(){try{if(S.seeded.duo0104)return;S.seeded.duo0104=true;if(S.profile&&S.profile.legacy&&!S.partner){const nm=nextMonday();startDuo(nm>S.weekStart?nm:S.weekStart,{name:"Lui"});S.seeded.duoSeen=true}save()}catch(err){console.error(err)}}
function boot(){
  /* chi apre Schiscia per la prima volta fa il questionario; gli altri trovano la giornata di oggi */
  if(!S.profile){startOnboarding();return}
  autoWeek();seedDuo();show("oggi")}
{const m=location.hash.match(/^#s=([A-Za-z0-9_-]+)/);if(m)openGuest(m[1]).catch(e=>{console.error(e);GUEST=null;S=load();applyProfile();boot();toast("Il link è incompleto: fattelo rimandare")});else boot()}
window.addEventListener("hashchange",()=>{if(/^#s=/.test(location.hash))location.reload()});
if("serviceWorker" in navigator){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});warmArt()})}
