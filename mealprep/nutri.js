/* ============ VALORI NUTRIZIONALI ============
 Per 100 g di parte edibile, a crudo o come si compra (legumi in lattina e pesce in scatola: sgocciolati).
 nome: [kcal, proteine g, carboidrati disponibili g, grammi di un pezzo]. Valori tipici da tabelle di composizione, arrotondati.
 Servono a stimare kcal e proteine delle ricette tue e a leggere quelle incollate. */
const NUT={
 "farro perlato":[335,15,67],"orzo perlato":[320,10,70],"riso integrale":[340,7.5,72],"riso":[335,7,79],"couscous integrale":[355,13,67],"pasta integrale":[335,13,63],"pasta":[353,12,72],"pane integrale":[240,8.5,46,40],"pane":[275,8.5,57,40],
 "farina di mais per polenta":[355,8.5,76],"grano saraceno":[340,13,66],"miglio":[360,11.5,71],"quinoa":[368,14,58],"bulgur":[342,12.5,70],"fiocchi d'avena":[375,13,60],"farina integrale":[325,12,62],"farina 00":[340,11,74],"amido di mais":[350,.3,87],"pangrattato":[350,10.5,70],
 "pasta di lenticchie rosse":[335,25,50],"pasta di piselli":[335,21,50],"pasta agli spinaci, broccoli e basilico":[345,13,67],"sfoglie per lasagne":[360,13,71],"gnocchi di patate":[150,3.5,33],"pasta brisé":[430,7,42,230],"pasta sfoglia":[400,6,38,230],
 "lenticchie rosse decorticate":[340,25,52],"lenticchie secche":[325,23.5,51],"lenticchie in lattina":[90,7,14,240],"ceci":[120,7,17,240],"ceci secchi":[335,21,47],"fagioli borlotti":[95,7,14,240],"fagioli cannellini":[92,7,14,240],"fagioli neri":[95,7,14,240],"fagioli secchi":[310,22,47],"piselli surgelati":[70,5.5,9],
 "soia granulare":[340,50,20],"tofu naturale":[125,13,2],"tofu affumicato":[160,16,2],"tempeh":[185,19,8],"seitan":[135,24,5],"edamame surgelati":[122,11,4],"hummus":[240,7,13],
 "uova":[135,12.5,.5,55],"albume":[45,10.5,0,33],"ricotta":[150,9.5,3.5],"feta":[265,15,1],"mozzarella":[253,18.7,1],"scamorza":[330,25,1],"parmigiano grattugiato":[390,33,0],"pecorino":[390,26,0],"yogurt greco 0%":[57,10,4],"yogurt magro bianco":[40,4,5],"yogurt di soia":[50,4,2],"kefir":[55,3.4,4],"latte":[47,3.3,5],"bevanda di soia":[40,3.2,2],"bevanda di avena":[45,1,7],"burro":[755,.8,1],"panna":[330,2.3,3],
 "filetti di merluzzo surgelati":[72,17,0],"salmone":[185,19,0],"orata":[120,20,0],"tonno al naturale":[105,24.5,0,56],"sgombro al naturale":[180,21,0,95],"sardine in scatola":[200,24,0,90],"sardine fresche":[80,12.5,1],"alici fresche":[96,17,1.5],"gamberi":[70,14,2],
 "petto di pollo":[105,23.5,0],"sovracosce di pollo senza pelle":[120,14.5,0],"macinato di tacchino":[125,21,0],"fesa di tacchino":[107,24,0],"macinato di manzo magro":[140,20.5,0],"spezzatino di manzo":[125,21,0],"filetto di maiale":[115,21,0],"lonza di maiale":[145,21,0],"salsiccia":[300,15,1],"bresaola":[150,32,0],"prosciutto cotto":[140,20,1],"speck":[300,28,1],"cotechino precotto":[310,17,0,500],
 "zucca":[24,1.1,3.5],"broccoli":[33,3,3],"cavolfiore":[27,3,3,700],"cavolini di bruxelles":[42,4,4],"cavolo cappuccio":[22,2,3,1000],"cavolo nero":[35,3.3,3],"cavolo cinese":[14,1.3,1.5,800],"verza":[27,2,3.5,1000],"finocchi":[13,1.2,1.5,230],"porri":[33,2,5.5,150],"carciofi":[30,2.7,2.5,60],"radicchio":[18,1.4,1.6,250],"valeriana":[18,2,1],"rucola":[28,2.6,3],"lattuga":[19,1.8,2.2,300],"spinaci freschi":[31,3.4,3],"spinaci surgelati":[30,3,2],"bietole":[19,1.8,2],"cime di rapa":[28,3,2.5],
 "asparagi":[29,3.6,3.3],"ravanelli":[13,.8,1.8,150],"cipollotti":[30,1.7,5,120],"zucchine":[14,1.3,1.4,200],"peperoni":[28,.9,5,180],"melanzana":[20,1.1,2.6,300],"pomodori":[19,1,3.5,120],"pomodorini":[20,1,3.5,15],"pomodori maturi":[19,1,3.5,120],"cetrioli":[14,.7,1.8,200],"barbabietole precotte":[42,1.7,8],"carote":[39,1.1,7.6,80],"cipolla":[28,1,5.7,120],"cipolla rossa":[28,1,5.7,120],"scalogno":[60,2,11,25],"funghi champignon":[22,3.5,1],"fagiolini":[24,2.1,2.4],"sedano":[20,2.3,2.4,40],"sedano rapa":[25,1.8,4],"patate":[80,2,18,150],"patate dolci":[87,1.5,20,200],"topinambur":[40,2,7],"mais in lattina":[95,3,19,140],"crauti":[20,1.2,2],"aglio":[45,1,8.4,4],"zenzero fresco":[60,1.5,10,8],"germogli misti":[30,3,3],
 "passata di pomodoro":[33,1.5,5.5],"pelati":[23,1.2,3.5],"concentrato di pomodoro":[95,4.5,18],"olive nere":[230,1.6,1,4],"olive verdi":[140,.8,1,4],"capperi":[25,2.3,2],"latte di cocco":[180,1.8,3],"salsa di soia":[65,8,6],"miso":[190,12,25],"senape":[95,5.5,6],"aceto":[20,0,.5],"dado vegetale":[230,10,20,10],
 "noci":[690,15,5],"mandorle":[620,22,5],"nocciole":[655,14,6],"anacardi":[590,18,28],"pistacchi":[600,20,17],"pinoli":[600,30,4],"semi di chia":[450,17,4],"semi di zucca":[560,28,10],"semi di girasole":[590,20,12],"semi di sesamo":[590,18,10],"burro di arachidi":[610,25,14],"crema 100% nocciole":[660,15,7],"tahina":[600,17,12],"uvetta":[290,2,70],"datteri":[285,2.5,65,8],"cioccolato fondente 85%":[590,10,20],"cacao amaro":[350,20,12],
 "mele":[52,.3,12,160],"pere":[45,.3,9.5,180],"arance":[40,.7,8,180],"limone":[15,.6,1.5,60],"banane":[82,1.2,18,120],"kiwi":[48,1.2,9,80],"avocado":[190,2,1.8,150],"mandarini":[60,.8,14,65],"fragole":[30,.9,5.5],"albicocche":[30,.4,7,50],"pesche":[30,.8,6.5,150],"uva":[62,.5,15.5],"fichi":[50,.9,11.5],"prugne":[45,.5,10.5],"melograno":[65,.5,16,250],"cachi":[65,.6,16,170],"mirtilli":[45,.9,5.5],"castagne":[165,3,37],
 "olio evo":[899,0,0],"olio di semi":[899,0,0],"olio extravergine":[899,0,0],"zucchero":[390,0,100],"miele":[305,.6,80],"vino bianco":[70,0,0],"vino rosso":[75,0,0],"birra":[35,.2,3.5],"dolcificante eritritolo e stevia":[10,0,0]
};
const NUT_FREE=/^(sale|pepe|acqua|prezzemol|basilic|rosmarin|salvia|timo|alloro|foglie di alloro|origan|menta|anet|curcuma|cumin|semi di cumino|paprika|curry|cannella|noce moscata|peperoncino|zafferano|spezie|erbe|stevia|lievito|bicarbonato|aceto)/;
const NUT_ALIAS=[[/\bolio\b/,"olio evo"],[/parmigian|\bgrana\b/,"parmigiano grattugiato"],[/lenticchie rosse/,"lenticchie rosse decorticate"],[/lenticchie/,"lenticchie secche"],[/borlotti/,"fagioli borlotti"],[/cannellini|fagioli bianchi/,"fagioli cannellini"],[/fagioli/,"fagioli borlotti"],[/ceci/,"ceci"],[/merluzz|nasello|platessa/,"filetti di merluzzo surgelati"],[/tonno/,"tonno al naturale"],[/sgombr/,"sgombro al naturale"],
 [/sovracosc|cosce di pollo/,"sovracosce di pollo senza pelle"],[/pollo/,"petto di pollo"],[/tacchino/,"macinato di tacchino"],[/macinato|manzo|vitello/,"macinato di manzo magro"],[/salsicc/,"salsiccia"],[/maiale|lonza|arista/,"lonza di maiale"],[/prosciutto/,"prosciutto cotto"],[/passata|salsa di pomodoro|polpa di pomodoro/,"passata di pomodoro"],[/pelati/,"pelati"],[/pomodorin/,"pomodorini"],[/pomodor/,"pomodori"],[/patate dolci/,"patate dolci"],[/patat/,"patate"],[/cipolla rossa|cipolle rosse/,"cipolla rossa"],[/cipoll/,"cipolla"],[/carot/,"carote"],[/zucchin/,"zucchine"],[/melanzan/,"melanzana"],[/peperon/,"peperoni"],[/spinac/,"spinaci freschi"],[/fungh|champignon/,"funghi champignon"],[/broccol/,"broccoli"],[/cavolfior/,"cavolfiore"],[/zucca/,"zucca"],[/porr[oi]/,"porri"],
 [/yogurt greco/,"yogurt greco 0%"],[/yogurt/,"yogurt magro bianco"],[/latte di cocco/,"latte di cocco"],[/latte|bevanda/,"bevanda di soia"],[/mozzarell/,"mozzarella"],[/scamorz|provol/,"scamorza"],[/uov[ao]/,"uova"],[/tofu/,"tofu naturale"],[/seitan/,"seitan"],[/riso/,"riso"],[/spaghett|penne|fusill|rigaton|maccheron|\bpasta\b/,"pasta"],[/farina/,"farina 00"],[/\bpane\b/,"pane"],[/burro/,"burro"],[/noci\b/,"noci"],[/salmon/,"salmone"],[/gamber/,"gamberi"],[/alici|acciugh/,"alici fresche"],[/sardin/,"sardine fresche"],[/panna/,"panna"],[/pecorin/,"pecorino"],[/vino/,"vino bianco"]];
function nutKey(name){const n=norm(name).trim();const direct=Object.keys(NUT).find(k=>norm(k)===n);if(direct)return direct;
  const m=Object.keys(NUT).filter(k=>matchNames(k,name)).sort((a,b)=>b.length-a.length)[0];if(m)return m;
  const a=NUT_ALIAS.find(([re])=>re.test(n));return a?a[1]:null}
/* grammi di un ingrediente: "300 g", "2 lattine", "1 cucchiaio", "3" (pezzi) */
function gramsOf(q,key){const c=canon(q);if(!c)return null;if(c.u==="g"||c.u==="ml")return c.n;const pc=(NUT[key]||[])[3];
  if(c.u==="spicch")return c.n*4;if(c.u==="costa")return c.n*40;if(c.u==="cm")return c.n*5;
  if(/mazz|ciuff|foglie|ramett|vasett|bustin/.test(norm(q)))return pc?c.n*pc:c.n*10;return pc?c.n*pc:null}
/* stima per porzione. oil = cucchiai d'olio di cottura non elencati negli ingredienti */
function calcNut(ings,portions,oil=0){let k=oil*90,p=0,c=0;const miss=[];let n=0;
  ings.forEach(i=>{if(!i.n||!i.n.trim())return;const nm=norm(i.n).trim();const key=nutKey(i.n);
    if(!key||NUT_FREE.test(nm)&&!/zucca/.test(nm)){if(!NUT_FREE.test(nm))miss.push(i.n);return}
    const g=gramsOf(i.q,key);if(g===null){if(i.q&&!/q\.?b/i.test(i.q)||!i.q)miss.push(i.n);return}const v=NUT[key];k+=v[0]*g/100;p+=v[1]*g/100;c+=v[2]*g/100;n++});
  const P=Math.max(1,portions);return{kcal:Math.round(k/P/5)*5,protein:Math.round(p/P),carb:Math.round(c/P),miss,n}}

/* ============ LEGGE UNA RICETTA INCOLLATA ============
 Accetta il testo copiato da un sito, da un messaggio o dalla risposta di Claude: titolo, ingredienti, procedimento */
const UNIT_RE="kg|g|gr|grammi|ml|cl|l|litri|litro|cucchiaini|cucchiaino|cucchiai|cucchiaio|spicchi|spicchio|lattine|lattina|scatolette|scatoletta|scatole|scatola|confezioni|confezione|rotoli|rotolo|coste|costa|mazzi|mazzetto|mazzo|ciuffo|rametti|rametto|foglie|foglia|bustine|bustina|fette|fetta|pizzico|vasetto|cespo|cm";
const NUMW={un:1,uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,mezzo:.5,mezza:.5};
function parseIngLine(line){let t=line.replace(/^[\s\-–•*·▪◦✓☐\d.)]*(?<=[-–•*·▪◦✓☐)])\s*/,"").trim();if(!t)return null;
  t=t.replace(/(\d)\s*[\/⁄]\s*(\d)/g,(m,a,b)=>String(Math.round(a/b*100)/100)).replace(/½/g,"0.5").replace(/¼/g,"0.25").replace(/¾/g,"0.75").replace(/(\d)\s+0\.(\d+)/g,"$1.$2");
  const num="(\\d+(?:[.,]\\d+)?)(?:\\s*[-–]\\s*\\d+(?:[.,]\\d+)?)?";const fmt=(n,u)=>{const v=parseFloat(String(n).replace(",","."));let uu=(u||"").toLowerCase();if(/^(gr|grammi)$/.test(uu))uu="g";if(/^litr/.test(uu))uu="l";return`${String(v).replace(".",",")}${uu?" "+uu:""}`};
  const clean=s=>s.replace(/^\s*(di|d'|d’)\s*/i,"").replace(/\(.*?\)/g,"").replace(/,.*$/,"").replace(/\s+(q\.?\s?b\.?|quanto basta)\.?$/i,"").trim().replace(/[.;:]$/,"");
  let m=t.match(new RegExp(`^${num}\\s*(${UNIT_RE})?\\b\\.?\\s+(.+)$`,"i"));if(m&&/[a-zà-ù]/i.test(m[3]))return{q:fmt(m[1],m[2]),n:clean(m[3])};
  m=t.match(new RegExp(`^(.+?)[\\s:,–-]+${num}\\s*(${UNIT_RE})?\\b\\.?\\s*(?:\\(.*\\))?$`,"i"));if(m)return{q:fmt(m[2],m[3]),n:clean(m[1])};
  m=t.match(new RegExp(`^(${Object.keys(NUMW).join("|")})\\s+(${UNIT_RE})?\\b\\s*(.+)$`,"i"));if(m&&t.length<60)return{q:fmt(NUMW[m[1].toLowerCase()],m[2]),n:clean(m[3])};
  if(t.length<48&&(/q\.?\s?b\.?$|quanto basta/i.test(t)||!/[.!?]$/.test(t)))return{q:"",n:clean(t)};return null}
function guessRep(n){const c=ingCats(n),x=norm(n);if(c.has("carne"))return"Carne";if(c.has("pesce")||c.has("crostacei"))return"Pesce";if(/surgelat/.test(x))return"Surgelati";
  if(/^(sale|pepe|olio|acqua|curcuma|cumino|paprika|origano|rosmarino|alloro|cannella|noce moscata|curry|aceto)/.test(x))return"Basi";
  if(c.has("latte")||c.has("uova")||/tofu|tempeh|seitan|bevanda|brise|sfoglia|hummus/.test(x))return"Frigo";if(/^pane\b/.test(x))return"Panetteria";
  const k=nutKey(n);if(k&&(produceSeason(k)||/^(carote|cipoll|scalogno|funghi|patate|sedano|aglio|zenzero|limone|avocado|banane|porri|zucca)/.test(norm(k))))return"Ortofrutta";if(/prezzemol|basilic|menta|salvia|timo|anet/.test(x))return"Ortofrutta";return"Dispensa"}
function parseRecipe(txt){const lines=String(txt||"").replace(/\r/g,"").replace(/[*_#`]+/g,"").split("\n").map(l=>l.trim());const o={name:"",portions:4,prepMin:15,cookMin:30,temp:0,equip:"fuochi",ing:[],steps:[],cons:""};
  let mode="",seen=false;const H=l=>norm(l).replace(/[:.\s]+$/,"");
  const whole=norm(txt);const p=whole.match(/(?:per|porzioni|dosi per|persone|serve)\D{0,14}(\d{1,2})\s*(?:persone|porzioni)?/)||whole.match(/(\d{1,2})\s*(?:persone|porzioni)/);if(p)o.portions=Math.min(20,Math.max(1,+p[1]));
  const toMin=s=>{const h=s.match(/(\d+)\s*(?:h|or[ae])/),m=s.match(/(\d+)\s*(?:m|min)/);return(h?+h[1]*60:0)+(m?+m[1]:0)};
  const pr=whole.match(/preparazione\D{0,6}((?:\d+\s*(?:h|or[ae])\s*(?:e\s*)?)?(?:\d+\s*min\w*)?)/),ck=whole.match(/cottura\D{0,6}((?:\d+\s*(?:h|or[ae])\s*(?:e\s*)?)?(?:\d+\s*min\w*)?)/);if(pr&&toMin(pr[1]))o.prepMin=toMin(pr[1]);if(ck&&toMin(ck[1]))o.cookMin=toMin(ck[1]);
  const tp=whole.match(/(\d{3})\s*(?:°|gradi)/);if(tp&&/forno/.test(whole)){o.equip="forno";o.temp=+tp[1]}
  for(const l of lines){if(!l)continue;const h=H(l);
    if(/^(ingredienti|occorrente|cosa serve)\b/.test(h)&&h.length<48){mode="ing";seen=true;const r=l.split(":").slice(1).join(":").trim();if(r&&!/persone|porzioni/i.test(r))r.split(/[,;]/).forEach(x=>{const i=parseIngLine(x);if(i&&i.n)o.ing.push(i)});continue}
    if(/^(procedimento|preparazione|istruzioni|come si fa|come preparare|passaggi|svolgimento|metodo)\b/.test(h)&&h.length<48&&!/\d+\s*(min|h|or)/.test(h)){mode="step";seen=true;continue}
    if(/^(conservazione|note|consigli)\b/.test(h)&&h.length<200){const r=l.split(":").slice(1).join(":").trim();mode="cons";if(r)o.cons=r;continue}
    if(/^(porzioni|dosi|tempo|preparazione|cottura|difficolta|calorie|costo|forno)\b.*\d/.test(h)&&h.length<60)continue;
    if(!o.name&&mode===""){o.name=l.replace(/^(titolo|ricetta|nome)\s*:\s*/i,"").replace(/[.:]$/,"").slice(0,80);continue}
    if(mode==="ing"){const i=parseIngLine(l);if(i&&i.n)o.ing.push(i);else o.steps.push(l);continue}
    if(mode==="cons"){o.cons=(o.cons+" "+l).trim();continue}
    if(mode==="step"){o.steps.push(l.replace(/^\s*(passo|step)?\s*\d+\s*[.):\-–]\s*/i,"").replace(/^[-•*]\s*/,""));continue}
    if(!seen){const i=/^[-•*]|^\d+\s*(g|kg|ml|l|cucchia)?\b/i.test(l)?parseIngLine(l):null;if(i&&i.n)o.ing.push(i);else if(l.length>40)o.steps.push(l)}}
  o.ing=o.ing.filter(i=>i.n.length>1&&i.n.length<70).map(i=>({...i,r:guessRep(i.n)}));o.steps=o.steps.filter(s=>s.length>3);return o}
