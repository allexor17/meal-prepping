/* ============ PEZZI COMUNI ============ */
const per=w=>{const n=nameOfW(w);return n==="Tu"?"per te":`per ${n}`};
const tag=(w,t)=>`<em class="who ${w}">${esc(t||nameOfW(w))}</em>`;
const shortWeek=ws=>{const a=addDays(ws,0),b=addDays(ws,4);return a.getMonth()===b.getMonth()?`${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}`:`${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]}`};
function thumb(r){if(r.photo)return`<img class="thumb" src="${r.photo}" alt="">`;if(r.draw)return`<canvas class="thumb" data-draw="${r.id}" aria-hidden="true"></canvas>`;return`<span class="thumb ph" aria-hidden="true">${esc(((r.name||"?").trim()[0]||"?").toUpperCase())}</span>`}
function whoBadge(r){if(!PB||r.role!=="main")return"";const w=whoFor(r);return w==="ab"?`<span class="wb ab">in due</span>`:w==="a"?`<span class="wb a">${esc(nameA())}</span>`:w==="b"?`<span class="wb b">${esc(nameB())}</span>`:""}
function whoLine(r){if(!PB||!["main","base","side"].includes(r.role))return"";const w=whoFor(r);if(w==="ab")return`<p class="small muted">Va bene a tutti e due.</p>`;
  if(w==="a"){const x=whyNotB(r)[0];return`<p class="small">${tag("a")} la mangia, ${tag("b")} no: ${esc(x?x.t:"")}.</p>`}if(w==="b"){const x=whyNot(r)[0];return`<p class="small">${tag("b")} la mangia, ${tag("a")} no: ${esc(x?x.t:"")}.</p>`}return""}
function twinNote(r){if(!PB)return"";const m=TWINS[r.id],k=Object.keys(TWINS).find(k=>TWINS[k]===r.id),o=R(m||k||"");if(!o)return"";return`<div class="note par"><h4>Ha un piatto gemello</h4>${esc(o.name)}: ${m?"la versione senza carne":"la versione con la carne"}. Fate la stessa base in una pentola grande, dividetela in due e aggiungete le proteine solo alla fine, ognuno nella sua pentola.</div>`}
/* quale settimana si sta guardando */
function renderSwitch(){const el=document.getElementById("weekSwitch"),on=["settimana","spesa","piano"].includes(view)&&S.profile&&S.weekStart;el.hidden=!on;
  if(!on){return}
  const cur=isNextView()?S.alt:S,nx=isNextView()?S:S.alt;const n=isNextView();
  el.innerHTML=`<button type="button" aria-pressed="${!n}" data-wk="cur">${shortWeek(cur.weekStart)}</button>${nx?`<button type="button" aria-pressed="${n}" data-wk="next">${shortWeek(nx.weekStart)}</button>`:GUEST?"":`<button type="button" class="add" data-wk="plan">Prepara la prossima</button>`}`;
  el.querySelectorAll("[data-wk]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.wk;if(k==="plan"){const g=planNext();toast(g&&g.note||"Settimana prossima pronta");show(view);return}if((k==="next")!==isNextView()){swapWeek();show(view)}}))}

/* ============ LA SCHISCIA: UN PASTO VISTO DALL'ALTO ============ */
function tin(d,i,m,o={}){const s=d[m],e=eaters(s,i,m),duo=duoOn(),two=e.length===2,iss=s.lock?[]:slotIssues(s,i,m),st=slotStatus(s,i+1);
  const a=e.includes("a")?mainOf(s,"a"):null,b=duo&&e.includes("b")?mainOf(s,"b"):null,fork=two&&a!==b;const one=a||b;
  const nut=w=>{const n=slotNut(s,w);return numsOf(w)&&(n.k||n.p)?`<span class="n ${duo?w:""}">${n.k} kcal · ${n.p} g</span>`:""};
  const empty=`<span class="dish muted">Tocca per scegliere</span>`;
  const cell=(r,cls,t)=>`<span class="cell ${cls}">${t||""}${r?`${thumb(r)}<span class="dish">${esc(nameOf(r))}</span>`:empty}</span>`;
  const baseR=s.b&&R(s.b)&&e.some(w=>eatsBase(s,w))?R(s.b):null,sideR=s.s&&R(s.s),kR=s.k&&R(s.k)&&R(s.k).role!=="main"?R(s.k):null;
  const small=[baseR&&`<span class="cell c-s">${esc(baseR.name)}${two&&e.filter(w=>eatsBase(s,w)).length===1?` <small>solo ${esc(per(e.find(w=>eatsBase(s,w))))}</small>`:""}</span>`,sideR&&`<span class="cell c-s">${esc(nameOf(sideR))}</span>`,kR&&`<span class="cell c-s">${esc(kR.name)}</span>`].filter(Boolean);
  const adds=(list,w)=>(list||[]).map(B).filter(Boolean).map(x=>`<span class="plus ${duo?w:""}">+ ${esc(x.name.toLowerCase())}</span>`).join("");
  const inv=[...new Set(["m","q","b","s"].flatMap(k=>s[k]&&R(s[k])?recipeInv(R(s[k])).used:[]))];const stock=stockMain(s);
  return`<button class="tin${fork?" fork":""}${e.length?"":" off"}${o.big?" big":""}" type="button" data-d="${i}" data-t="${m}">
    <span class="tin-h"><b>${m==="p"?"Pranzo":"Cena"}</b>${s.lock?`<span class="lock">già cucinato</span>`:""}<span class="nuts">${e.map(nut).join("")}</span></span>
    ${e.length?`<span class="tin-g n${small.length}">${fork?cell(a,"c-a",tag("a"))+cell(b,"c-b",tag("b")):cell(one,"c-m"+(duo&&!two?` c-${e[0]}`:""),duo&&!two?tag(e[0],`solo ${per(e[0])}`):"")}${small.join("")}</span>`:`<span class="tin-off">Nessuno a tavola: qui non si cucina</span>`}
    ${(()=>{const f=[st&&st.k!=="fr"?`<span class="tape ${st.k}">${st.t}</span>`:"",stock?`<span class="plus home">già pronto nelle scorte</span>`:"",adds(s.x,"a"),duo?adds(s.y,"b"):"",inv.length?`<span class="plus home">da casa: ${esc(inv.map(x=>x.name).join(", "))}</span>`:"",s.n?`<span class="plus">${esc(s.n)}</span>`:"",iss.length?`<span class="plus bad">non va più: ${esc(iss[0].name.toLowerCase())}, ${esc(iss[0].t)}</span>`:""].filter(Boolean).join("");return e.length&&f?`<span class="tin-f">${f}</span>`:""})()}
  </button>`}
function slim(d,i,t){const x=d.sn[t],s=x.id&&SN(x.id),f=x.f&&FRT(x.f);
  return`<button class="slim" type="button" data-d="${i}" data-t="${t}"><b>${t==="col"?"Colazione":"Spuntino"}</b><span>${s?esc(s.name)+(s.fruit&&f?`: ${esc(f.label)}`:""):"tocca per scegliere"}</span>${s&&s.ferm?`<i>fermentato</i>`:""}</button>`}
function dayNums(d,i){const duo=duoOn(),ferm=!S.profile||S.profile.goals.ferm;const one=w=>{const n=dayNut(d,w,i),T=dayT(w,i);if(!numsOf(w)||!T.k)return"";const tol=Math.max(60,Math.round(100*T.k/1800)),kOk=Math.abs(n.k-T.k)<=tol,pOk=n.p>=T.pmin&&n.p<=T.pmax+(duo?10:0),cOk=!T.carb||n.c<=T.carb;
    return`<span class="dn ${duo?w:""}">${duo?`<em>${esc(nameOfW(w))}</em>`:""}<span class="${kOk?"":"off"}">${n.k} kcal</span><span class="${pOk?"":"off"}">${n.p} g prot.</span>${T.carb?`<span class="${cOk?"":"off"}">${n.c} g carbo</span>`:""}</span>`};
  return`<div class="daynums">${one("a")}${duo?one("b"):""}${ferm&&!dayFerm(d)?`<span class="dn"><span class="off">manca un fermentato</span></span>`:""}</div>`}
const MM=["Lun","Mar","Mer","Gio","Ven"];
function weekMap(){const sp=weekSplit(),mt=weekMeat(),p=S.partner;
  return`<div class="wmap"><div class="wgrid" role="img" aria-label="${sp.same} pasti uguali, ${sp.fork} con due piatti diversi">${MM.map((n,i)=>`<span class="wd">${n}</span>${["p","c"].map(m=>{const c=sp.map.find(x=>x.i===i&&x.m===m);return`<i class="wc ${c?c.k:"off"}"></i>`}).join("")}`).join("")}</div>
    <div class="wtext"><p class="lead"><b>${sp.same} ${sp.same===1?"pasto uguale":"pasti uguali"}</b>${sp.fork?`, <b>${sp.fork}</b> ${sp.fork===1?"a bivio":"a bivio"}`:""}${sp.solo?`, ${sp.solo} da soli`:""}.</p>
      <p class="small">${sp.fork?`Nei pasti a bivio base e contorno restano in comune: cambia solo il piatto principale.`:"Cucinate tutto una volta sola."} ${PB&&!pfDiet(PB).no.includes("carne")?`Carne ${per("b")}: <b>${mt.n} su ${p.meat}</b>${mt.red?`, di cui ${mt.red} rossa`:""}.`:""}</p></div></div>`}
const MENU_WHY=()=>{const P=S.profile||legacyProfile(),T=dayT();const b=[];if(duoOn())return"";b.push(`Menu ${MENU_ADJ[P.diet]||""}${P.carbs==="keto"?" chetogenico":P.carbs==="low"?" con pochi carboidrati":""}, ricette di stagione`);if(showNums())b.push(`${T.k} kcal e ${T.pmin}–${T.pmax} g di proteine ${T.full?"al giorno":"nei pasti che prepari"}`);return b.join(", ")+"."};
function renderWeek(){
  const pl=planned(),moves=computeMoves(),nb=document.getElementById("newsBox");
  const filled=S.week.some((d,i)=>["p","c"].some(m=>pl[m]&&slotFilled(d[m])));
  nb.innerHTML=newsCard()+(filled?"":`<div class="warnbox stack"><h4>Questa settimana è vuota</h4><p class="small">Con il profilo così non trovo abbastanza ricette per riempirla.</p>${diagnoseHTML(diagnose())}<div class="row"><button class="btn sm" type="button" id="emptyProf">Apri il profilo</button></div></div>`);bindNews(nb);
  const ep=nb.querySelector("#emptyProf");ep&&ep.addEventListener("click",()=>show("profilo"));
  document.getElementById("weekIntro").innerHTML=duoOn()?weekMap():`<p class="small">${MENU_WHY()}</p>`;
  document.getElementById("dayStrip").innerHTML=DAYS.map((n,i)=>`<a href="#g${i}" data-go="${i}">${MM[i]} <b>${addDays(S.weekStart,i).getDate()}</b></a>`).join("");
  document.querySelectorAll("[data-go]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();const t=document.getElementById("g"+a.dataset.go);t&&t.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}));
  const mv=(k,l)=>moves[k]?`<p class="moveline"><span class="tape fz">${l}</span> dal freezer al frigo: ${esc([...moves[k]].join(", "))}</p>`:"";
  const days=document.getElementById("days");
  days.innerHTML=mv(0,"domenica sera")+S.week.map((d,i)=>`<section class="dayrow" id="g${i}"><div class="dayhead"><h2>${DAYS[i]} <span>${fmtDate(addDays(S.weekStart,i))}</span></h2>${dayNums(d,i)}</div>
      ${renderSuppRow(d,i)}<div class="meals">${pl.col?slim(d,i,"col"):""}${pl.p?tin(d,i,"p"):""}${pl.spu?slim(d,i,"spu"):""}${pl.c?tin(d,i,"c"):""}</div>${i<4?mv(i+1,"stasera"):""}</section>`).join("");
  bindTiles(days);bindSupps(days);renderVariety();renderCostBox(document.getElementById("weekCost"));renderAddons();renderChecks();drawCanvases()}
function bindTiles(root){root.querySelectorAll("[data-d][data-t]").forEach(t=>t.addEventListener("click",()=>openEditor(+t.dataset.d,t.dataset.t)))}

/* ============ EQUILIBRIO, COSTO, CONTROLLI ============ */
function renderCostBox(el){const its=shopItems().filter(i=>!invFind(i.n)),have=new Set(S.have),c=costOf(its,have);const only=w=>costOf(its.filter(i=>i.who===w),have);const duo=duoOn();
  const ex=duo?["a","b"].map(w=>({w,c:only(w)})).filter(x=>x.c.max>.5):[];
  el.innerHTML=`<div><div class="lab">Spesa stimata alla Coop</div><div class="big num">${euroR(c.min,c.max)}</div></div><p class="small muted">${duo?"Per due, ":""}pasti, colazioni e spuntini${c.unknown?` · ${c.unknown} articoli senza prezzo`:""}, senza quello che avete già${ex.length?`.<br>Dentro ci sono ${ex.map(x=>`${euroR(x.c.min,x.c.max)} solo ${per(x.w)}`).join(" e ")}`:""}.</p>`}
function renderVariety(){
  const P=S.profile||legacyProfile(),G=P.goals,duo=duoOn(),fish=!pfDiet(P).no.includes("pesce")&&!(P.allergies||[]).includes("pesce");
  const pl=weekPlants(S.week,S.addons),fam=[...weekFamilies(S.week)],oily=weekOily(S.week),fermDays=S.week.filter(d=>dayFerm(d)).length;
  const pv=prevInfo(),prevFam=new Set((pv&&pv.families)||[]),famNew=fam.filter(f=>!prevFam.has(f)).length,ms=weekMains(S.week),dup=ms.some(r=>srcClash(r,ms).length),fams=new Set(ms.map(mainFam));
  const ala=pl.set.has("noci")||pl.set.has("chia");const it=(ok,l,b,s)=>`<div class="vitem ${ok?"ok":"no"}"><span class="lab">${l}</span><span class="big">${b}</span><span class="sub">${s}</span></div>`;
  const mt=duo?weekMeat():null,meats=duo&&!pfDiet(PB).no.includes("carne");
  const srcLine=w=>Object.entries(srcCount(S.week,w)).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${k} ${n}`).join(", ");
  document.getElementById("variety").innerHTML=`<h3>Com'è bilanciata</h3><div class="vgrid">
    ${G.plants?it(pl.set.size>=PLANTS_TARGET,"Piante diverse",`${pl.set.size} su ${PLANTS_TARGET}`,"la regola dell'American Gut Project"):""}
    ${meats?it(mt.n<=S.partner.meat&&mt.red<=S.partner.red,`Carne ${per("b")}`,`${mt.n} su ${S.partner.meat}`,mt.n?[...new Set(mt.g.map(x=>x.r.name.toLowerCase()))].map(esc).join(", "):"questa settimana nessuna"):""}
    ${G.ferm?it(fermDays>=5,"Fermentati",`${fermDays} giorni su 5`,"almeno uno al giorno"):""}
    ${P.carbs==="keto"?"":it(fam.length>=2&&(!prevFam.size||famNew>0),"Cereali",fam.map(f=>FAMILY_LABEL[f]||f).join(" e ")||"nessuno",prevFam.size?(famNew?"diversi dalla settimana prima":"uguali alla settimana prima"):"due famiglie botaniche")}
    ${fish&&G.oily?it(oily.length,"Pesce azzurro",oily.length?"c'è":"manca",oily.length?esc(oily.join(", ").toLowerCase())+(duo?`, ${per("a")}`:""):"sgombro o sardine: omega-3"):""}
    ${!fish||duo&&!G.oily?it(ala,"Omega-3 vegetali",ala?"ci sono":"mancano",ala?"noci o semi di chia":"aggiungi noci o semi di chia"):""}
    ${it(!dup,"Fonti proteiche",`${fams.size} ${fams.size===1?"famiglia":"famiglie"}`,duo?`${esc(nameA())}: ${srcLine("a")}<br>${esc(nameB())}: ${srcLine("b")}`:esc(ms.map(r=>srcOf(r).join(" e ")).join(", ")))}
   </div>${G.plants&&pl.set.size<PLANTS_TARGET?`<p class="small"><b>Per arrivare a ${PLANTS_TARGET}:</b> ${varietyTips(pl.set).join("; ")}.</p>`:""}
   <details class="more"><summary>Quali piante ci sono</summary><p class="plantlist">${[...pl.set].sort().join(", ")}</p>${pl.herbs.size?`<p class="plantlist"><b>Erbe e spezie:</b> ${[...pl.herbs].sort().join(", ")}</p>`:""}</details>`}
function renderChecks(){
  const u=usage(),warns=[],extra=[],duo=duoOn();
  Object.entries(u).forEach(([id,list])=>{const r=R(id);list.forEach(x=>{if(status(r,x.day).k==="bad")warns.push(`<b>${esc(r.name)}</b> ${DAYS[x.day-1].toLowerCase()}: dura ${r.fridgeDays} giorni e non si congela. Spostala prima nella settimana.`)});
    const left=leftoverOf(r,list);if(!duo&&list.length>r.portions)warns.push(`<b>${esc(r.name)}</b> serve ${list.length} volte e rende ${r.portions} porzioni: nella spesa le dosi sono già aumentate.`);if(left>0&&r.role==="main")extra.push({r,left})});
  if(S.week.some(d=>slotFilled(d.p)||slotFilled(d.c)))["a",...(duo?["b"]:[])].forEach(w=>{const low=[],hi=[],lo=[];S.week.forEach((d,i)=>{const n=dayNut(d,w,i),T=dayT(w,i);if(!T.k)return;const tol=Math.max(120,Math.round(200*T.k/1800));if(n.p<T.pmin)low.push(i);if(n.k>T.k+tol)hi.push(i);if(n.k<T.k-tol)lo.push(i);if(T.carb&&n.c>T.carb+10)warns.push(`<b>${DAYS[i]}</b>: ${n.c} g di carboidrati, sopra i ${T.carb} del tuo profilo.`)});
    const L=a=>a.map(i=>DAYS[i].toLowerCase()).join(", "),who=duo?`<b>${esc(nameOfW(w))}</b>, `:"";if(low.length)warns.push(`${who}${L(low)}: poche proteine. Aggiungi qualcosa dal pasto (uova, yogurt, legumi, tofu).`);if(lo.length)warns.push(`${who}${L(lo)}: giornata leggera rispetto all'obiettivo.`);if(hi.length)warns.push(`${who}${L(hi)}: giornata sopra l'obiettivo.`)});
  S.week.forEach((d,i)=>["p","c"].forEach(m=>{const s=d[m];if(s.lock||!planned()[m])return;const is=slotIssues(s,i,m);if(is.length)warns.push(`<b>${DAYS[i]} a ${m==="p"?"pranzo":"cena"}</b>: ${esc(is[0].name)} ${esc(is[0].t)}. Dal profilo puoi rifare i pasti che non vanno più bene.`);
    if(m==="p")[...new Set(eaters(s,i,m).map(w=>mainOf(s,w)))].forEach(mm=>{if(mm&&!lunchOk(mm))warns.push(`<b>${DAYS[i]} a pranzo</b>: ${esc(mm.name)} è da mangiare caldo, e a pranzo non puoi scaldare.`)})}));
  if(duo&&!pfDiet(PB).no.includes("carne")){const mt=weekMeat(),p=S.partner;if(mt.n>p.meat)warns.push(`Carne ${per("b")}: ${mt.n} pasti, il limite che avete scelto è ${p.meat}.`);if(mt.red>p.red)warns.push(`Carne rossa ${per("b")}: ${mt.red} pasti, il limite è ${p.red}.`)}
  const need={};S.week.forEach((d,i)=>["col","spu"].forEach(t=>{const s=SN(d.sn[t].id);if(s&&s.needs&&!stockCount(s.needs)&&!S.addons.includes(s.needs))(need[s.needs]=need[s.needs]||[]).push(DAYS[i].toLowerCase())}));
  Object.entries(need).forEach(([id,ds])=>warns.push(`${ds.join(", ")}: serve <b>${esc(R(id).name.toLowerCase())}</b>, che non hai in casa. Mettila in programma dai dolci.`));
  [...new Set(S.week.flatMap(d=>[d.p.k,d.c.k]).filter(Boolean))].filter(id=>plannedK(id)>stockCount(id,"freezer")).forEach(id=>warns.push(`<b>${esc((R(id)||{}).name||id)}</b>: in settimana ne usi ${plannedK(id)}, in freezer ne hai ${stockCount(id,"freezer")}.`));
  {const ms=weekMains(S.week),seen=new Set();ms.forEach(r=>srcClash(r,ms).forEach(x=>{const k=[r.id,x.id].sort().join();if(seen.has(k))return;seen.add(k);warns.push(`<b>${esc(r.name)}</b> e <b>${esc(x.name)}</b> hanno la stessa fonte proteica (${esc(srcOf(r).filter(s=>srcOf(x).includes(s)).join(", "))}).`)}))}
  const wEnd=iso(addDays(S.weekStart,4));(S.inventory||[]).filter(it=>(it.exp&&it.exp<=wEnd)||effPriority(it)==="breve").filter(it=>!weekUsesInv(it)).forEach(it=>{const rs=recipesUsing(it,true).slice(0,3).map(r=>r.name.toLowerCase());warns.push(`<b>${esc(it.name)}</b>${it.exp?` scade il ${fmtDate(new Date(it.exp+"T12:00:00"))}`:" è da consumare presto"} e non è nella settimana.${rs.length?` La usano: ${esc(rs.join(", "))}.`:""}`)});
  let h="";if(warns.length)h+=`<div class="warnbox"><h4>Da controllare</h4><ul>${warns.map(w=>`<li>${w}</li>`).join("")}</ul></div>`;
  if(extra.length)h+=`<div class="panel stack"><h4>Avanzeranno</h4>${extra.map(({r,left})=>{const done=S.leftoverDone.includes(S.weekStart+r.id);return`<div class="row between"><span>${left} × ${esc(r.name)}${r.freezer?"":` (non si congela: entro ${r.fridgeDays} giorni)`}</span>${r.freezer?(done?`<span class="small muted">nelle scorte</span>`:`<button class="btn ghost sm" type="button" data-left="${r.id}" data-n="${left}">Metti nelle scorte</button>`):""}</div>`}).join("")}</div>`;
  const el=document.getElementById("weekChecks");el.innerHTML=h;
  el.querySelectorAll("[data-left]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.left;addStock(id,+b.dataset.n,"freezer",iso(addDays(S.weekStart,-1)));S.leftoverDone.push(S.weekStart+id);save();toast("Aggiunte alle scorte");renderChecks()}))}
let regenArmed=false;
document.getElementById("regen").addEventListener("click",e=>{const b=e.currentTarget;if(!regenArmed){regenArmed=true;b.textContent="Tocca ancora: cambia i pasti non bloccati";setTimeout(()=>{regenArmed=false;b.textContent="Proponi un'altra settimana"},3500);return}
  regenArmed=false;b.textContent="Proponi un'altra settimana";S.seed=(S.seed||1)+1;const g=generateWeek(S.weekStart,S.seed,{pins:pinsOf(S.week)});S.week=g.week;S.have=[];save();show("settimana");toast(g.note||"Nuova proposta")});

/* ============ MODIFICA DI UN PASTO ============ */
function optsFor(role,sel,w,meal){const m=weekMonth(),P=w==="b"?PB:S.profile;const ok=r=>w==="ab"?allowed(r)&&canB(r):w==="b"?canB(r):allowed(r);
  const rs=S.recipes.filter(r=>r.role===role&&(ok(r)||r.id===sel)).sort((a,b)=>inSeason(b,m)-inSeason(a,m)||a.name.localeCompare(b.name));const f=r=>w==="b"?pfW(r,"b"):pf(r);
  const o=r=>`<option value="${r.id}"${r.id===sel?" selected":""}>${esc(r.name)}${ok(r)?"":" (non adatta)"}${meal==="p"&&!lunchOk(r)?" (da scaldare)":""}${numsOf(w==="b"?"b":"a")?` · ${Math.round(r.protein*f(r))} g`:""}</option>`;
  const ins=rs.filter(r=>inSeason(r,m)),off=rs.filter(r=>!inSeason(r,m));return`<option value="">nessuno</option>${ins.map(o).join("")}${off.length?`<optgroup label="Fuori stagione">${off.map(o).join("")}</optgroup>`:""}`}
function stockOpts(sel){const rids=[...new Set(S.stock.filter(s=>s.where==="freezer").map(s=>s.rid))];if(sel&&!rids.includes(sel))rids.push(sel);
  const others=S.recipes.filter(r=>!rids.includes(r.id)&&fits(r)&&(r.role==="scorta"||(r.role==="main"&&r.freezer))).sort((a,b)=>a.name.localeCompare(b.name));
  return`<option value="">nessuno</option>`+rids.map(id=>{const r=R(id),avail=stockCount(id,"freezer")-plannedK(id)+(id===sel?1:0);return`<option value="${id}"${id===sel?" selected":""}>${esc(r?r.name:id)} (${Math.max(0,avail)} in freezer)</option>`}).join("")
    +(others.length?`<optgroup label="Ce l'ho in freezer ma non è registrato">${others.map(r=>`<option value="new:${r.id}">${esc(r.name)}${r.role==="main"?" (piatto pronto)":" (sugo)"}</option>`).join("")}</optgroup>`:"")}
/* alternative a un piatto, con quello che cambia davvero */
function alternatives(i,m,w){const s=S.week[i][m],cur=mainOf(s,w==="b"?"b":"a"),duo=duoOn();if(!cur)return[];const day=i+1,month=weekMonth(),shared=w==="ab";
  const ok=r=>r!==cur&&r.role==="main"&&r.auto!==false&&inSeason(r,month)&&(day<=r.fridgeDays||r.freezer)&&(m==="c"||lunchOk(r))&&(shared?allowed(r)&&canB(r):w==="b"?canB(r):allowed(r));
  const other=m==="p"?"c":"p",ws=shared?["a","b"]:[w];const inWeek=weekMains(S.week);const base=costOf(shopItems().filter(x=>!invFind(x.n))),b0=(base.min+base.max)/2;
  const set=r=>{if(shared||(!duo||w==="a"))s.m=r.id;if(w==="b")s.q=r.id===s.m?null:r.id};const keep={m:s.m,q:s.q};MEMO=new Map();
  let list=S.recipes.filter(ok).filter(r=>!ws.some(x=>mainOf(S.week[i][other],x)===r)).map(r=>{const here=inWeek.includes(r),st=stockCount(r.id,"freezer"),clash=srcClash(r,inWeek.filter(x=>x!==cur)).length;
    return{r,here,st,sc:(here?-4:0)+(st?-5:0)+(clash&&!here?6:0)-recipeInv(r).sc*1.5-(r.fav?2:0)-likeW(r)*1.2+Math.abs(r.kcal-cur.kcal)/90+(mainFam(r)===mainFam(cur)&&!here?2:0)}}).sort((a,b)=>a.sc-b.sc);
  const pickL=[...list.filter(x=>x.here).slice(0,2),...list.filter(x=>!x.here)].slice(0,4);
  const out=pickL.map(x=>{const k0=slotNut(s,ws[0]);set(x.r);const k1=slotNut(s,ws[0]),c=costOf(shopItems().filter(z=>!invFind(z.n)));s.m=keep.m;s.q=keep.q;const e=effTimes(x.r);return{...x,dk:k1.k-k0.k,dp:k1.p-k0.p,dc:(c.min+c.max)/2-b0,time:x.here?0:e.prep+e.cook}});MEMO=null;return out}
function altHTML(i,m,w){const a=alternatives(i,m,w);if(!a.length)return"";const sg=n=>(n>0?"+":n<0?"−":"±")+Math.abs(n);
  return`<div class="alts">${a.map(x=>`<button type="button" class="alt" data-alt="${x.r.id}" data-aw="${w}">${thumb(x.r)}<span><b>${esc(x.r.name)}</b><small>${[x.here?"c'è già nella settimana, nessuna preparazione in più":x.st?`${x.st} in freezer`:`${x.time} minuti in più domenica`,numsOf(w==="b"?"b":"a")?`${sg(x.dk)} kcal, ${sg(x.dp)} g proteine`:"",Math.abs(x.dc)>=.5?`spesa ${sg(Math.round(x.dc))} €`:""].filter(Boolean).join(" · ")}</small></span></button>`).join("")}</div>`}
/* perché c'è questo piatto */
function whyHere(i,m){const s=S.week[i][m],out=[],e=eaters(s,i,m),duo=duoOn();const a=e.includes("a")?mainOf(s,"a"):null,b=duo&&e.includes("b")?mainOf(s,"b"):null;const r=a||b;if(!r)return"";
  if(duo&&a&&b&&a!==b){if(isMeat(b)&&isFish(a))out.push(`Qui ${nameA()==="Tu"?"mangi":nameA()+" mangia"} pesce: ho messo nello stesso pasto la carne di ${nameB()}, così i pasti con due piatti diversi sono il meno possibile`);else if(TWINS[b.id]===a.id)out.push("Sono piatti gemelli: stessa base in pentola, cambia solo la proteina alla fine");else if(isFish(a))out.push(`${nameB()} non mangia questo pesce: per lui c'è una porzione in più di un piatto che cucinate comunque`);else if(isMeat(b))out.push(`È uno dei ${S.partner.meat} pasti con la carne di ${nameB()}`)}
  const n=usage()[r.id]||[];if(r.oily)out.push("È pesce azzurro: gli omega-3 della settimana arrivano da qui");const iv=[...new Set([a,b].filter(Boolean).flatMap(x=>recipeInv(x).used))];if(iv.length)out.push(`Usa quello che avete in casa: ${iv.map(x=>x.name).join(", ")}`);
  if(S.wish&&S.wish.weekStart===S.weekStart&&S.wish.ids.includes(r.id))out.push("L'hai chiesto tu per questa settimana");const st=status(r,i+1);if(st.k==="fz")out.push(`Dopo ${r.fridgeDays} giorni in frigo non si tiene: questa porzione va in freezer la domenica`);
  if(r.seasonal||r.months.length<12)out.push(`È di stagione a ${MONTHS_LONG[weekMonth()-1]}`);if(n.length>1)out.push(`Si cucina una volta e copre ${n.length} pasti`);
  return out.length?`<details class="more"><summary>Perché è qui</summary><ul class="why">${out.slice(0,5).map(x=>`<li>${esc(x)}.</li>`).join("")}</ul></details>`:""}
function renderEditor(){
  if(editing&&editing.supp)return renderSuppEditor();
  const{i,t}=editing,d=S.week[i],body=document.getElementById("sheetBody"),duo=duoOn();
  document.getElementById("sheetTitle").textContent=`${{col:"Colazione",p:"Pranzo",spu:"Spuntino",c:"Cena"}[t]} di ${DAYS[i].toLowerCase()}`;
  if(t==="col"||t==="spu"){const x=d.sn[t],s=x.id&&SN(x.id);
    body.innerHTML=`<label class="f">${t==="col"?"Colazione":"Spuntino"}<select id="ed-sn">${snackOpts(t==="col"?"colazione":"spuntino",x.id)}</select></label>${s&&s.fruit?`<label class="f">Frutta<select id="ed-fr">${fruitOpts(x.f)}</select></label>`:""}
      ${s?`<div class="infobox small">${["a",...(duo&&PB.snacks?["b"]:[])].filter(numsOf).map(w=>{const n=snackNut(x,w);return`${duo?tag(w)+" ":""}<b>${n.k} kcal, ${n.p} g di proteine</b>`}).join("<br>")}${s.ferm?"<br>Fermentato vivo.":""}<br>${esc(s.why)}</div>`:""}`;
    const sel=body.querySelector("#ed-sn");sel.addEventListener("change",()=>{x.id=sel.value||null;const ns=SN(sel.value);if(ns&&ns.fruit&&!x.f){const f=FRUITS.find(f=>f.months.includes(weekMonth()));x.f=f?f.id:null}save();renderEditor()});
    const fr=body.querySelector("#ed-fr");fr&&fr.addEventListener("change",()=>{x.f=fr.value;save();renderEditor()});return}
  const s=d[t],e=eaters(s,i,t),two=e.length===2,fork=two&&!!s.q&&s.q!==s.m,only=e.length===1?e[0]:null;
  const line=(key,lab,role,w)=>{const id=key==="q"?s.q:s[key],r=id&&R(id),st=r?status(r,i+1):null;const bad=r?(w==="ab"?[...whyNot(r).map(x=>x.t),...(PB?whyNotB(r).map(x=>`${x.t} (${nameB()})`):[])]:w==="b"?whyNotB(r).map(x=>x.t):whyNot(r).map(x=>x.t)):[];
    return`<label class="f">${lab}<select data-k="${key}">${optsFor(role,id,w,t)}</select></label>${st&&st.k!=="fr"?`<p><span class="tape ${st.k}">${esc(st.t)}</span></p>`:""}${bad.length?`<p class="small warnline">Attenzione: ${esc([...new Set(bad)].join("; "))}.</p>`:""}`};
  const adds=(key,w)=>{const P=w==="b"?PB:undefined;return`<div class="f"><span class="flab">Aggiunte${duo?` ${per(w)}`:""}</span><div class="row">${(s[key]||[]).map((id,k)=>{const b=B(id);return b?`<span class="boost ${duo?w:""}">${esc(b.name)}${b.ing?` (${b.ing.q})`:""}<button type="button" data-bx="${key}${k}" aria-label="Togli ${esc(b.name)}">×</button></span>`:""}).join("")}<select class="addx" data-ax="${key}" aria-label="Aggiungi"><option value="">+ aggiungi</option>${BOOSTERS.filter(b=>itemOk(b,P)).map(b=>`<option value="${b.id}">${esc(b.name)}${numsOf(w)?` · +${b.protein} g`:""}</option>`).join("")}</select></div></div>`};
  const sw=only||"ab";
  body.innerHTML=`<label class="check lockline"><input type="checkbox" id="ed-lock" ${s.lock?"checked":""}> Già cucinato: non cambiarlo più</label>
    ${duo?`<div class="f"><span class="flab">Chi mangia</span><div class="row">${["a","b"].map(w=>`<button class="chip who-${w}" type="button" data-eat="${w}" aria-pressed="${e.includes(w)}">${esc(nameOfW(w))}</button>`).join("")}</div></div>`:""}
    ${e.length?`${fork?`<div class="split"><div class="side a">${line("m",`Piatto ${per("a")}`,"main","a")}${altHTML(i,t,"a")}</div><div class="side b">${line("q",`Piatto ${per("b")}`,"main","b")}${altHTML(i,t,"b")}</div></div><button class="btn ghost sm" type="button" id="ed-join">Mangiate la stessa cosa</button>`
      :`${line("m",two?"Piatto per tutti e due":"Piatto principale","main",duo?sw:"a")}${altHTML(i,t,duo?sw:"a")}${two?`<button class="btn ghost sm" type="button" id="ed-fork">${esc(nameB())} mangia qualcos'altro</button>`:""}`}
    ${whyHere(i,t)}
    ${S.profile&&S.profile.carbs==="keto"&&!s.b&&!duo?"":line("b",two?"Base in comune":"Base","base",duo?(two?"ab":sw):"a")}${line("s",two?"Contorno in comune":"Contorno","side",duo?(two?"ab":sw):"a")}
    ${e.includes("a")?adds("x","a"):""}${duo&&e.includes("b")?adds("y","b"):""}
    <details class="more"><summary>Dalle scorte del freezer, note</summary><div class="stack"><label class="f">Sugo o piatto pronto<select data-kk="1">${stockOpts(s.k)}</select></label><p class="small muted">Un sugo condisce; un piatto già pronto prende il posto del principale, non si cucina e non si compra.</p>
      <label class="f">Nota<input type="text" id="ed-note" value="${esc(s.n)}" placeholder="Es. condire con limone"></label></div></details>`:`<p class="muted">Nessuno mangia a casa: questo pasto non entra né nella spesa né nel piano.</p>`}`;
  const g=q=>body.querySelector(q),again=()=>{save();renderEditor();drawCanvases()};
  body.querySelectorAll("select[data-k]").forEach(sel=>sel.addEventListener("change",()=>{const k=sel.dataset.k;s[k]=sel.value||null;if(k==="m"&&sel.value&&stockMain({k:s.k}))s.k=null;if(k==="q"&&s.q===s.m)s.q=null;again()}));
  body.querySelectorAll("[data-alt]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.alt;if(b.dataset.aw==="b"&&two)s.q=id===s.m?null:id;else{s.m=id;if(s.q===id)s.q=null}const need=e.some(w=>{const r=mainOf(s,w);return r&&!r.withBase});if(!need)s.b=null;again();toast("Cambiato")}));
  body.querySelectorAll("[data-eat]").forEach(b=>b.addEventListener("click",()=>{const w=b.dataset.eat,set=new Set(e);if(set.has(w)&&w==="a"&&set.size===2&&s.q){s.m=s.q;s.q=null}set.has(w)?set.delete(w):set.add(w);s.w=["a","b"].filter(x=>set.has(x)).join("");if(s.w!=="ab")s.q=null;if(s.w==="ab"&&s.m&&!allowed(R(s.m))){const alt=weekMains(S.week).find(r=>allowed(r)&&(i<r.fridgeDays||r.freezer));s.q=s.m;s.m=alt?alt.id:null}
    if(s.w==="ab"&&s.m&&!s.q&&!canB(R(s.m))){const alt=weekMains(S.week).find(r=>canB(r)&&!isMeat(r)&&(i<r.fridgeDays||r.freezer));if(alt)s.q=alt.id}again()}));
  const fk=g("#ed-fork");fk&&fk.addEventListener("click",()=>{const mt=weekMeat();const c=S.recipes.filter(r=>r.role==="main"&&r.auto!==false&&canB(r)&&inSeason(r,weekMonth())&&r.id!==s.m&&(i<r.fridgeDays||r.freezer));const inW=weekMains(S.week);const r=(mt.n<S.partner.meat?c.find(r=>isMeat(r)&&inW.includes(r)):null)||c.find(r=>inW.includes(r)&&!isMeat(r))||c[0];if(r)s.q=r.id;again()});
  const jn=g("#ed-join");jn&&jn.addEventListener("click",()=>{if(!canB(R(s.m)||{})&&s.q&&allowed(R(s.q)))s.m=s.q;s.q=null;again()});
  const kk=g("select[data-kk]");kk&&kk.addEventListener("change",()=>{let v=kk.value||null;if(v&&v.startsWith("new:")){v=v.slice(4);addStock(v,e.length||1,"freezer");toast(`Registrato in Casa: ${e.length||1} in freezer`)}s.k=v;if(v&&R(v)&&R(v).role==="main"){s.m=null}again()});
  body.querySelectorAll("[data-bx]").forEach(b=>b.addEventListener("click",()=>{s[b.dataset.bx[0]].splice(+b.dataset.bx.slice(1),1);again()}));
  body.querySelectorAll("[data-ax]").forEach(x=>x.addEventListener("change",()=>{if(!x.value)return;(s[x.dataset.ax]=s[x.dataset.ax]||[]).push(x.value);again()}));
  const nt=g("#ed-note");nt&&nt.addEventListener("change",()=>{s.n=nt.value;save()});g("#ed-lock").addEventListener("change",x=>{s.lock=x.target.checked;save()});
  document.getElementById("sheetDay").innerHTML=dayNums(d,i);drawCanvases()}

/* ============ SPESA ============ */
let editingPrice=null,shopF="tutto";
function splitReps(items){const n=REPARTI.filter(r=>r!=="Basi").map(r=>({r,n:items.filter(i=>i.r===r).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n);const g={a:[],b:[]},c={a:0,b:0};n.forEach(x=>{const w=x.r==="Carne"&&S.partner?"b":c.a<=c.b?"a":"b";g[w].push(x.r);c[w]+=x.n});return g}
function shopText(items,title){const c=costOf(items);return(title?title+"\n\n":"")+REPARTI.map(rep=>{const its=items.filter(i=>i.r===rep);return its.length?rep.toUpperCase()+"\n"+its.map(i=>`- ${i.n}${i.q.length?" ("+mergeQ(i.q)+")":""}${duoOn()&&i.who==="b"?` · solo ${per("b")}`:""}`).join("\n"):""}).filter(Boolean).join("\n\n")+`\n\nStima Coop: ${euroR(c.min,c.max)}`}
async function sendText(title,text){try{if(navigator.share){await navigator.share({title,text});return}}catch(e){if(e&&e.name==="AbortError")return}
  try{await navigator.clipboard.writeText(text);toast("Copiato: incollalo dove vuoi")}catch(e){const fb=document.getElementById("copyFallback");fb.hidden=false;fb.value=text;fb.focus();fb.select();toast("Seleziona e copia dal riquadro")}}
function renderShop(){
  const all=shopItems(),have=new Set(S.have),duo=duoOn(),items=all.filter(i=>!invFind(i.n)),inPantry=all.filter(i=>invFind(i.n)),todo=items.filter(i=>!have.has(i.k)&&i.r!=="Basi");
  renderCostBox(document.getElementById("shopCost"));const prev=prevInfo();
  document.getElementById("shopDiff").innerHTML=prev?(()=>{const cur=shopKeys(S.week,S.addons),old=new Set(prev.keys),nw=[...cur].filter(k=>!old.has(k)).length;return`<p class="small muted">${nw} ingredienti su ${cur.size} non c'erano la settimana prima.</p>`})():"";
  const tools=document.getElementById("shopTools");tools.innerHTML=`<div class="row">${[["tutto","Tutto"],["manca",`Da comprare (${todo.length})`],...(duo?[["giri","Dividiamoci i reparti"]]:[])].map(([k,l])=>`<button class="chip" type="button" data-sfl="${k}" aria-pressed="${shopF===k}">${l}</button>`).join("")}</div>`;
  tools.querySelectorAll("[data-sfl]").forEach(b=>b.addEventListener("click",()=>{shopF=b.dataset.sfl;renderShop()}));
  const m=weekMonth(),fruitSwap=i=>i.src.includes("frutta")?`<select class="swap" data-swap="${esc(i.k)}" aria-label="Sostituisci ${esc(i.n)}"><option value="">non c'è? sostituisci con…</option>${FRUITS.slice().sort((a,b)=>b.months.includes(m)-a.months.includes(m)).filter(f=>f.n.toLowerCase()!==i.k).map(f=>`<option value="${f.id}">${esc(f.label)}${f.months.includes(m)?"":" (fuori stagione)"}</option>`).join("")}</select>`:"";
  const row=(i,rep)=>{const c=rep==="Basi"?null:itemCost(i),e=priceEntry(i.n);return`<div class="item${have.has(i.k)?" have":""}"><input type="checkbox" id="s-${esc(i.k)}" data-k="${esc(i.k)}" ${have.has(i.k)?"checked":""}><label for="s-${esc(i.k)}">${esc(i.n)}${duo&&i.who.length===1?` ${tag(i.who,`solo ${per(i.who)}`)}`:""}</label><span class="qty">${esc(mergeQ(i.q))}</span>
      <div class="src"><span>${esc(i.src.join(", "))}</span><span class="row">${rep==="Basi"?"":`<button class="price" type="button" data-pk="${esc(i.k)}">${c?euroD(c.min,c.max):"aggiungi prezzo"}</button>`}<button class="linkbtn" type="button" data-pan="${esc(i.k)}">ce l'ho</button></span></div>${fruitSwap(i)?`<div class="src">${fruitSwap(i)}</div>`:""}
      ${editingPrice===i.k?`<div class="priceedit"><label>Confezione<input type="text" id="pe-size" value="${e?esc(e.unit==="pack"?"1":`${e.size} ${e.unit}`):""}" placeholder="500 g"></label><label>Prezzo €<input type="number" step="0.01" min="0" id="pe-price" value="${e?((e.min+e.max)/2).toFixed(2):""}"></label><button class="btn sm" type="button" id="pe-save">Salva</button></div>`:""}</div>`};
  const vis=shopF==="manca"?items.filter(i=>!have.has(i.k)):items;const reps=list=>list.map(rep=>{const its=vis.filter(i=>i.r===rep);return its.length?`<h3 class="rep">${rep==="Basi"?"Basi: probabilmente le avete già":rep}</h3>${its.map(i=>row(i,rep)).join("")}`:""}).join("");
  let h="";if(shopF==="giri"&&duo){const g=splitReps(items);h=["a","b"].map(w=>`<div class="giro ${w}"><div class="row between"><h3>${tag(w)} ${w==="a"&&!GUEST?"prendi":"prende"} ${items.filter(i=>g[w].includes(i.r)&&!have.has(i.k)).length} cose</h3><button class="btn sm" type="button" data-send="${w}">Manda</button></div>${reps(REPARTI.filter(r=>g[w].includes(r)))}</div>`).join("")+reps(["Basi"])}else h=reps(REPARTI);
  if(!vis.length)h+=`<p class="muted">${all.length?"Avete tutto.":"La settimana è vuota."}</p>`;
  if(inPantry.length)h+=`<h3 class="rep">Già in casa</h3><p class="small muted">Dalla sezione Casa: non sono nel costo. Controllate che bastino; se una cosa è finita, toccate "finito" e torna in lista.</p>`+inPantry.map(i=>{const it=invFind(i.n);return`<div class="item have"><span></span><label>${esc(i.n)}</label><span class="qty">${esc(mergeQ(i.q))}</span><div class="src"><span>${esc(it.name)}${it.qty?", "+esc(it.qty):""} (${it.where})</span><button class="linkbtn" type="button" data-unpan="${esc(it.id)}">finito</button></div></div>`}).join("");
  h+=`<p class="small muted foot">${S.profile&&S.profile.legacy?PRICE_SOURCE:PRICE_SOURCE_GENERIC}</p>`;
  const el=document.getElementById("shop");el.innerHTML=h;
  el.querySelectorAll("input[type=checkbox]").forEach(cb=>cb.addEventListener("change",()=>{const s=new Set(S.have);cb.checked?s.add(cb.dataset.k):s.delete(cb.dataset.k);S.have=[...s];save();renderShop()}));
  el.querySelectorAll("[data-pk]").forEach(b=>b.addEventListener("click",()=>{editingPrice=editingPrice===b.dataset.pk?null:b.dataset.pk;renderShop()}));
  el.querySelectorAll("[data-send]").forEach(b=>b.addEventListener("click",()=>{const w=b.dataset.send,g=splitReps(items);sendText("Spesa",shopText(items.filter(i=>g[w].includes(i.r)&&!have.has(i.k)),`Spesa ${shortWeek(S.weekStart)}, il giro di ${nameOfW(w)}`))}));
  el.querySelectorAll("[data-pan]").forEach(b=>b.addEventListener("click",()=>{const it=all.find(x=>x.k===b.dataset.pan);const where=it&&it.r==="Surgelati"?"freezer":it&&["Frigo","Ortofrutta","Pesce","Carne"].includes(it.r)?"frigo":"dispensa";S.inventory.push({id:uid("v"),name:it?it.n:b.dataset.pan,qty:"",where,exp:null,priority:where==="dispensa"?"lungo":"auto",added:iso(new Date())});save();toast("Aggiunto a Casa: non è più in lista");renderShop()}));
  el.querySelectorAll("[data-unpan]").forEach(b=>b.addEventListener("click",()=>{S.inventory=S.inventory.filter(x=>x.id!==b.dataset.unpan);save();toast("Tolto da Casa: torna in lista");renderShop()}));
  el.querySelectorAll("[data-swap]").forEach(sel=>sel.addEventListener("change",()=>{if(!sel.value)return;const from=sel.dataset.swap;let n=0;S.week.forEach(d=>["col","spu"].forEach(t=>{const x=d.sn&&d.sn[t];if(x&&x.f&&FRT(x.f)&&FRT(x.f).n.toLowerCase()===from){x.f=sel.value;n++}}));save();toast(`Sostituita in ${n} ${n===1?"spuntino":"spuntini"}`);renderShop()}));
  const ps=el.querySelector("#pe-save");ps&&ps.addEventListener("click",()=>{const c=canon(el.querySelector("#pe-size").value||"1"),p=parseFloat(String(el.querySelector("#pe-price").value).replace(",","."));if(!c||!(p>=0)){toast("Scrivi confezione (es. 500 g) e prezzo");return}const old=priceEntry(editingPrice)||{};S.prices[editingPrice]={size:c.n,unit:c.u,min:p,max:p,bulk:!!old.bulk};editingPrice=null;save();toast("Prezzo salvato");renderShop()});
  renderExtras()}
document.getElementById("copyShop").addEventListener("click",()=>{const have=new Set(S.have);sendText("Lista della spesa",shopText(shopItems().filter(i=>!have.has(i.k)&&!invFind(i.n)),`Spesa ${shortWeek(S.weekStart)}`))});
