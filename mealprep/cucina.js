/* ============ IL PIANO DELLA DOMENICA ============
 Mani (una o due persone), fornelli e forno sono corsie: si prova un gran numero di ordini e si tiene il più corto.
 La carne la prepara sempre la stessa persona, col suo tagliere; se si cucina da soli, dopo c'è il tempo di lavare tutto. */
const PREHEAT=15;
let PLAN_CFG={nb:2,robot:false,oven:"forno",cooks:1};
const cooksN=()=>duoOn()?(S.partner.cooks||1):1;
function simulate(order){const cfg=PLAN_CFG,two=cfg.cooks>1,tasks=[],hands=two?[0,0]:[0],nf=Math.max(1,cfg.nb+(cfg.robot?1:0)),burners=new Array(nf).fill(0),oven=[];const r5=x=>Math.ceil(x/5)*5,cap=cfg.oven==="air"?1:2,pre=cfg.oven==="air"?5:PREHEAT;
  for(const r of order){const prep=r5(r.prepMin||0),cook=r5(r.cookMin||0),h=two?(r._meat?1:r._fish?0:hands[0]<=hands[1]?0:1):0,s0=hands[h],pe=s0+prep;
    if(prep>0){tasks.push({lane:"m"+(h+1),s:s0,e:pe,t:r.name,id:r.id,kind:"prep"});hands[h]=pe;if(r._meat&&!two){tasks.push({lane:"m1",s:pe,e:pe+5,t:"Lava tagliere, coltello e mani",kind:"wash"});hands[h]=pe+5}}
    if((r.equip==="forno"||r.equip==="air")&&cook>0){const temp=(r.temp||200)-(r.equip==="air"?20:0);let t=Math.max(pe,pre,oven.length?oven[oven.length-1].s:0);
      for(let g=0;g<400;g++,t+=5){const over=oven.filter(o=>o.s<t+cook&&o.e>t);if(over.some(o=>o.temp!==temp))continue;
        const before=oven.filter(o=>o.e<=t).sort((a,b)=>b.e-a.e)[0];if(before&&before.temp!==temp&&!over.length&&t<before.e+(temp<before.temp?5:10))continue;
        let fit=true;for(let m=t;m<t+cook;m+=5)if(oven.filter(o=>o.s<=m&&o.e>m).length>=cap){fit=false;break}if(fit)break}
      oven.push({s:t,e:t+cook,temp});tasks.push({lane:"forno",s:t,e:t+cook,t:`${r.name}, ${temp} °C`,id:r.id,kind:"cook"})}
    else if(r.equip==="fuochi"&&cook>0){let b=0;for(let j=1;j<nf;j++)if(burners[j]<burners[b])b=j;const s=Math.max(pe,burners[b]);burners[b]=s+cook;tasks.push({lane:"f"+(b+1),s,e:s+cook,t:r.name,id:r.id,kind:"cook"})}}
  return{tasks,oven,end:Math.max(...hands,0,...tasks.map(t=>t.e))}}
function bestPlan(recs){if(!recs.length)return null;let best=null;const tryO=o=>{const s=simulate(o);if(!best||s.end<best.end)best=s};
  if(recs.length<=7){const perm=function*(a){if(a.length<=1){yield a.slice();return}for(let i=0;i<a.length;i++){const rest=a.slice(0,i).concat(a.slice(i+1));for(const p of perm(rest)){p.unshift(a[i]);yield p}}};for(const p of perm(recs))tryO(p)}
  else{const rnd=mulberry(42);tryO(recs.slice().sort((a,b)=>b.cookMin-a.cookMin));for(let i=0;i<6000;i++)tryO(shuffle(recs,rnd))}
  const pre=PLAN_CFG.oven==="air"?5:PREHEAT;if(best.oven.length){const f=best.oven.slice().sort((a,b)=>a.s-b.s)[0];best.tasks.push({lane:"forno",s:Math.max(0,f.s-pre),e:f.s,t:`${PLAN_CFG.oven==="air"?"Accendi la friggitrice":"Accendi il forno"}, ${f.temp} °C`,kind:"pre"})}
  const pt=PLAN_CFG.cooks>1?15:20;for(let c=1;c<=PLAN_CFG.cooks;c++)best.tasks.push({lane:"m"+c,s:best.end,e:best.end+pt,t:"Porziona ed etichetta",kind:"box"});best.end+=pt;return best}
const fmtT=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,"0")}`;
const fmtDur=m=>m<60?`${m} minuti`:`${Math.floor(m/60)} ${m<120?"ora":"ore"}${m%60?` e ${m%60}`:""}`;
function eggsNeeded(){let n=0;const duo=duoOn();S.week.forEach((d,i)=>{["p","c"].forEach(m=>[["x","a"],["y","b"]].forEach(([k,w])=>{if(eats(d[m],i,m,w))(d[m][k]||[]).forEach(id=>{if(id==="uova")n+=2})}));["col","spu"].forEach(t=>{const s=SN(d.sn[t].id);if(s&&s.eggs)n+=s.eggs*(duo&&PB.snacks?2:1)})});return n}
/* cosa si cucina: ricette della settimana con le dosi giuste, scorte e dolci in programma, uova sode */
function cookList(){const u=usage(),P=S.profile;const recs=[...Object.keys(u).map(id=>({r:R(id),list:u[id]})),...S.addons.map(id=>({r:R(id),list:null}))].filter(x=>x.r&&(x.r.prepMin||x.r.cookMin)).map(({r,list})=>{const e=taskTimes(r,list);return{...r,prepMin:e.prep,cookMin:e.cook,equip:e.equip,_notes:e.notes,_meat:isMeat(r),_fish:duoOn()&&isFish(r)&&S.partner.fish!=="si",_m:list?batchScale(r,list):1}});
  // gemelli: la base si fa una volta sola
  if(duoOn())recs.forEach(r=>{const t=TWINS[r.id];if(t&&recs.some(x=>x.id===t)){r.prepMin=Math.max(5,Math.round(r.prepMin*.4/5)*5);r._twin=t}});
  const eggs=eggsNeeded();if(eggs&&hasTool(P)("fuochi"))recs.push({id:"_uova",name:`${eggs} uova sode`,prepMin:0,cookMin:10,equip:"fuochi",_notes:[],_m:1});return recs}
let planMemo={k:"",p:null};
function thePlan(){PLAN_CFG={...laneCfg(S.profile),cooks:cooksN()};const recs=cookList(),k=JSON.stringify([recs.map(r=>[r.id,r.prepMin,r.cookMin,r.equip,r.temp]),PLAN_CFG]);if(planMemo.k!==k)planMemo={k,p:bestPlan(recs)};return{recs,plan:planMemo.p}}
function laneNames(){const cfg=PLAN_CFG,nf=cfg.nb+(cfg.robot?1:0);const L={forno:cfg.oven==="air"?"Friggitrice":"Forno",m1:cfg.cooks>1?nameA():"Mani",m2:nameB()};for(let j=1;j<=Math.max(1,nf);j++)L["f"+j]=cfg.robot&&j===nf?"Robot":"Fuoco "+j;return L}
function renderPlan(){
  const{recs,plan}=thePlan(),cfg=PLAN_CFG,P=S.profile,sum=document.getElementById("planSummary"),duo=duoOn();
  document.getElementById("planCooks").innerHTML=duo?`<div class="row"><button class="chip" type="button" data-ck="1" aria-pressed="${cfg.cooks===1}">Cucina una persona</button><button class="chip" type="button" data-ck="2" aria-pressed="${cfg.cooks>1}">Cucinate insieme</button></div>`:"";
  document.querySelectorAll("[data-ck]").forEach(b=>b.addEventListener("click",()=>{S.partner.cooks=+b.dataset.ck;save();renderPlan()}));
  if(!plan){sum.innerHTML=`<p class="muted">Niente da cucinare per questa settimana.</p>`;["tlList","tl","parNotes","portionBox"].forEach(i=>document.getElementById(i).innerHTML="");return}
  const hand=l=>plan.tasks.filter(t=>t.lane===l).reduce((a,t)=>a+t.e-t.s,0),bud=P?+P.time:0;let alone=0;
  if(cfg.cooks>1){const sv=PLAN_CFG;PLAN_CFG={...cfg,cooks:1};const key=planMemo.k+"|1";if(planMemo.aloneK!==key){planMemo.alone=bestPlan(recs).end;planMemo.aloneK=key}alone=planMemo.alone;PLAN_CFG=sv}
  sum.innerHTML=`<div class="cookhero"><p class="big num">${fmtT(plan.end)}</p><div><p class="lead">per ${recs.length} preparazioni${cfg.cooks>1?", a quattro mani":""}.</p><p class="small">${cfg.cooks>1?`${esc(nameA())} ${hand("m1")} minuti di lavoro, ${esc(nameB())} ${hand("m2")}.${alone-plan.end>=10?` Da soli ci vorrebbero ${fmtDur(alone)}.`:""}`:`Le mani lavorano ${fmtDur(hand("m1"))}, il resto cuoce da solo.`}${bud&&bud<240&&plan.end>bud+15?` È più di ${fmtDur(bud)}, il tempo del tuo profilo: togli un sugo o proponi un'altra settimana.`:""}</p></div>
    ${GUEST?"":`<button class="btn go" type="button" id="cookGo">${S.cook&&S.cook.ws===S.weekStart?"Riprendi a cucinare":"Inizia a cucinare"}</button>`}</div>`;
  const cg=document.getElementById("cookGo");cg&&cg.addEventListener("click",openCook);
  const LN=laneNames(),used=l=>plan.tasks.some(t=>t.lane===l),ORD=["m1",...(cfg.cooks>1?["m2"]:[]),...(cfg.oven?["forno"]:[]),...["f1","f2","f3","f4","f5"]].filter(l=>used(l));
  const tasks=plan.tasks.slice().sort((a,b)=>a.s-b.s||ORD.indexOf(a.lane)-ORD.indexOf(b.lane));const verb=t=>t.kind==="prep"?"Prepara: "+t.t:t.t;
  document.getElementById("tlList").innerHTML=tasks.map(t=>`<li><span class="num">${fmtT(t.s)}</span><div class="task l-${t.lane}"><b>${esc(LN[t.lane])}, fino a ${fmtT(t.e)}</b>${esc(verb(t))}</div></li>`).join("");
  const U=5,rows=Math.ceil(plan.end/U),tl=document.getElementById("tl");tl.style.gridTemplateRows=`auto repeat(${rows},var(--u))`;tl.style.gridTemplateColumns=`44px repeat(${ORD.length},minmax(112px,1fr))`;tl.style.minWidth=`${44+ORD.length*118}px`;
  let h=`<div class="lh"></div>`+ORD.map((l,i)=>`<div class="lh" style="grid-column:${i+2}">${esc(LN[l])}</div>`).join("");for(let m=0;m<plan.end;m+=15)h+=`<div class="tm" style="grid-column:1;grid-row:${m/U+2} / span ${Math.min(3,rows-m/U)}">${fmtT(m)}</div>`;
  tasks.forEach(t=>h+=`<div class="task l-${t.lane}${t.e-t.s<=5?" short":""}" style="grid-column:${ORD.indexOf(t.lane)+2};grid-row:${t.s/U+2} / ${t.e/U+2}" title="${esc(verb(t))}">${esc(t.t)}</div>`);tl.innerHTML=h;
  const meat=recs.some(r=>r._meat);
  document.getElementById("parNotes").innerHTML=`${meat&&duo?`<div class="note par"><h4>Carne e resto, separati</h4>${cfg.cooks>1?`La carne la prepara ${esc(nameB())}, con tagliere, coltello e teglia suoi.`:"Dopo la carne nel piano ci sono 5 minuti per lavare tagliere, coltello e mani."} In frigo la carne cruda sta sul ripiano più basso, così non gocciola su niente.</div>`:""}
    <details class="more"><summary>Consigli ricetta per ricetta</summary><div class="stack">${recs.filter(r=>r.par||(r._notes&&r._notes.length)||r._twin).map(r=>`<p class="small"><b>${esc(r.name)}.</b> ${esc([r._twin?`La base è la stessa di ${R(r._twin).name.toLowerCase()}: fatela insieme e dividetela.`:"",r.par,...(r._notes||[])].filter(Boolean).join(" "))}</p>`).join("")}</div></details>`;
  renderPortions(document.getElementById("portionBox"));setPlanView(S.planView||"list")}
function setPlanView(v){S.planView=v;save();document.getElementById("tlList").hidden=v!=="list";document.getElementById("tlGridWrap").hidden=v!=="grid";document.querySelectorAll("[data-pv]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.pv===v))}
document.querySelectorAll("[data-pv]").forEach(b=>b.addEventListener("click",()=>setPlanView(b.dataset.pv)));

/* ============ PORZIONI ED ETICHETTE ============
 Per ogni ricetta: quanti contenitori, di chi, in frigo o in freezer, e quanto pesa ciascuno se si pesa il totale cotto */
let weighed={};
function portionRows(){const u=usage(),duo=duoOn();return Object.entries(u).map(([id,list])=>{const r=R(id),m=batchScale(r,list),tot=m*r.portions;const by={a:{n:0,fr:0,fz:0,days:[]},b:{n:0,fr:0,fz:0,days:[]}};
    list.forEach(x=>[...x.who].forEach(w=>{const z=by[w],fz=status(r,x.day).k==="fz";z.n++;fz?z.fz++:z.fr++;z.days.push(`${MM[x.day-1].toLowerCase()} ${x.meal==="p"?"pranzo":"cena"}${fz?" (freezer)":""}`)}));return{r,tot,by,duo}}).sort((a,b)=>["main","base","side"].indexOf(a.r.role)-["main","base","side"].indexOf(b.r.role))}
function renderPortions(el){const rows=portionRows(),duo=duoOn();if(!rows.length){el.innerHTML="";return}
  const num=(z,w,x)=>{if(!z.n)return"";const f=pfW(x.r,w),g=weighed[x.r.id]?Math.round(weighed[x.r.id]*f/x.tot/5)*5:0;return`<p>${duo?tag(w)+" ":""}<b>${z.n} ${z.n===1?"contenitore":"contenitori"}</b>${g?` da <b>${g} g</b>`:duo&&z.n&&x.by[w==="a"?"b":"a"].n&&pfW(x.r,"b")!==pfW(x.r,"a")&&w==="b"?` più grandi (×${String(Math.round(pfW(x.r,"b")/pfW(x.r,"a")*10)/10).replace(".",",")})`:""}<br><span class="small muted">${z.days.join(", ")}</span></p>`};
  el.innerHTML=`<h2>Porzioni ed etichette</h2><p class="small muted">Pesa il totale cotto, scrivilo qui e ti dico quanto va in ogni contenitore. Le porzioni segnate freezer vanno congelate appena fredde.</p>${rows.map(x=>`<div class="portion"><div class="row between"><h4>${esc(x.r.name)}</h4><label class="weigh"><input type="number" inputmode="numeric" min="0" step="10" data-w="${x.r.id}" value="${weighed[x.r.id]||""}" placeholder="totale" aria-label="Peso totale cotto di ${esc(x.r.name)} in grammi"> g</label></div><div class="pp">${num(x.by.a,"a",x)}${num(x.by.b,"b",x)}</div></div>`).join("")}
    ${GUEST?"":`<div class="row"><button class="btn" type="button" id="lockAll">Ho cucinato tutto: blocca la settimana</button></div><p class="small muted">I pasti bloccati non cambiano più, nemmeno se rigeneri o modifichi il profilo.</p>`}`;
  el.querySelectorAll("[data-w]").forEach(i=>i.addEventListener("change",()=>{const v=+i.value;if(v>0)weighed[i.dataset.w]=v;else delete weighed[i.dataset.w];renderPortions(el)}));
  const la=el.querySelector("#lockAll");la&&la.addEventListener("click",()=>{S.week.forEach(d=>["p","c"].forEach(m=>{if(slotFilled(d[m]))d[m].lock=true}));S.cook=null;save();toast("Settimana bloccata. Buon appetito");show("settimana")})}

/* ============ CUCINA GUIDATA ============
 Una scheda per chi cucina, quello che sta sul fuoco con i timer, e l'ordine del piano. Lo stato è salvato: se chiudi l'app riprende da dove eri. */
let cookTick=null,wake=null,audio=null,openStep=null;
function beep(){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();[0,.25,.5].forEach(t=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.0001,audio.currentTime+t);g.gain.exponentialRampToValueAtTime(.4,audio.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+t+.2);o.start(audio.currentTime+t);o.stop(audio.currentTime+t+.22)})}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
async function keepAwake(on){try{if(on&&"wakeLock"in navigator&&!wake){wake=await navigator.wakeLock.request("screen");wake.addEventListener("release",()=>wake=null)}else if(!on&&wake){await wake.release();wake=null}}catch(e){wake=null}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&!document.getElementById("cook").hidden)keepAwake(true)});
function cookTasks(){const{recs,plan}=thePlan();return{recs,plan,tasks:plan.tasks.map((t,i)=>({...t,key:t.kind+":"+(t.id||t.t)+(t.kind==="box"?t.lane:"")})).sort((a,b)=>a.s-b.s)}}
function openCook(){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume&&audio.resume()}catch(e){}
  if(!S.cook||S.cook.ws!==S.weekStart)S.cook={ws:S.weekStart,start:Date.now(),done:{},timers:[]};save();document.getElementById("cook").hidden=false;document.body.style.overflow="hidden";keepAwake(true);renderCook();clearInterval(cookTick);cookTick=setInterval(tickCook,1000)}
function closeCook(){document.getElementById("cook").hidden=true;document.body.style.overflow="";clearInterval(cookTick);keepAwake(false);show(view)}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
function tickCook(){if(!S.cook)return;const now=Date.now();let ring=false;S.cook.timers.forEach(t=>{const el=document.querySelector(`[data-tm="${t.key}"]`);if(el)el.textContent=t.end>now?mmss(t.end-now):"pronto";if(t.end<=now&&!t.rung){t.rung=true;ring=true}});if(ring){beep();save();renderCook()}const c=document.getElementById("cookClock");if(c)c.textContent=fmtT(Math.floor((now-S.cook.start)/60000))}
function renderCook(){const el=document.getElementById("cook"),{recs,plan,tasks}=cookTasks(),C=S.cook,LN=laneNames(),rec=id=>recs.find(r=>r.id===id),done=t=>!!C.done[t.key],timer=k=>C.timers.find(t=>t.key===k);
  const total=tasks.length,nd=tasks.filter(done).length,lanes=PLAN_CFG.cooks>1?["m1","m2"]:["m1"];
  const boxReady=tasks.filter(t=>t.kind!=="box").every(done);
  const ready=tasks.filter(t=>["cook","pre"].includes(t.kind)&&!done(t)&&!timer(t.key)&&(t.kind==="pre"||!rec(t.id)||!rec(t.id).prepMin||C.done["prep:"+t.id]));
  const hand=lanes.map(l=>{const mine=tasks.filter(t=>t.lane===l&&!done(t)&&(t.kind!=="box"||boxReady)),t=mine[0],nx=mine[1],r=t&&rec(t.id),w=l==="m2"?"b":"a";
    const ing=r&&r.ing?ingOf(R(r.id)||r).map(i=>`<li><span class="q">${esc(duoOn()?scaleIng(i,r._m):niceScale(i.q,r._m))}</span><span>${esc(i.n)}</span></li>`).join(""):"";
    return`<section class="ck ${lanes.length>1?w:""}"><h3>${esc(LN[l])}</h3>${t?`<p class="cktitle">${esc(t.kind==="prep"?t.t:t.t)}</p><p class="small">${t.e-t.s} minuti${r&&r._meat?". Tagliere e coltello solo per la carne":""}${r&&r._twin?`. La base è la stessa di ${esc(R(r._twin).name.toLowerCase())}`:""}</p>
        ${r?`<details class="more" data-st="${r.id}" ${openStep===r.id?"open":""}><summary>Dosi e passaggi</summary><ul class="ing">${ing}</ul><ol class="steps">${(r.steps||[]).map(s=>`<li>${esc(s)}</li>`).join("")}</ol></details>`:""}
        <button class="btn go" type="button" data-done="${esc(t.key)}">Fatto</button>${nx?`<p class="small muted">Poi: ${esc(nx.t)}</p>`:""}`:`<p class="muted">${boxReady?"Finito.":"Aspetta che finisca la cottura, e intanto lava qualcosa."}</p>`}</section>`}).join("");
  const run=C.timers.filter(t=>!C.done[t.key]);
  el.innerHTML=`<div class="ck-in"><header class="ck-h"><button class="btn ghost sm" type="button" id="ckClose">Chiudi</button><p><b id="cookClock" class="num">0:00</b> di ${fmtT(plan.end)}</p><p class="small">${nd} su ${total}</p></header><div class="ck-bar"><i style="width:${Math.round(nd/total*100)}%"></i></div>
    ${nd===total?`<section class="ck fin"><p class="cktitle">Avete finito.</p><p>Tutto in frigo entro due ore. Le porzioni segnate freezer vanno congelate oggi.</p><button class="btn go" type="button" id="ckEnd">Vai a porzioni ed etichette</button></section>`:`<div class="ck-two n${lanes.length}">${hand}</div>`}
    ${ready.length?`<section class="ck soft"><h3>Pronto da mettere a cuocere</h3>${ready.map(t=>`<div class="row between ckrow"><span><b>${esc(t.t)}</b><br><span class="small muted">${esc(LN[t.lane])}</span></span><button class="btn sm" type="button" data-start="${esc(t.key)}" data-min="${t.e-t.s}">Avvia ${t.e-t.s} min</button></div>`).join("")}</section>`:""}
    ${run.length?`<section class="ck soft"><h3>Sta cuocendo</h3>${run.map(t=>{const x=tasks.find(z=>z.key===t.key),over=t.end<=Date.now();return`<div class="row between ckrow${over?" ring":""}"><span><b>${esc(x?x.t:"")}</b></span><span class="row"><b class="num tm" data-tm="${esc(t.key)}">${over?"pronto":mmss(t.end-Date.now())}</b><button class="btn ghost sm" type="button" data-more="${esc(t.key)}">+5</button><button class="btn sm" type="button" data-done="${esc(t.key)}">Tolto</button></span></div>`}).join("")}</section>`:""}
    <p class="small muted">Lo schermo resta acceso. I timer suonano solo con l'app aperta: se la chiudi, al ritorno trovi il tempo giusto ma non senti l'avviso.</p>
    <details class="more"><summary>Già fatto (${nd})</summary><div class="stack">${tasks.filter(done).map(t=>`<div class="row between"><span class="small">${esc(t.t)}</span><button class="linkbtn" type="button" data-undo="${esc(t.key)}">annulla</button></div>`).join("")||`<p class="small muted">Ancora niente.</p>`}</div></details>
    <button class="linkbtn" type="button" id="ckReset">Ricomincia da capo</button></div>`;
  const on=(q,fn)=>el.querySelectorAll(q).forEach(b=>b.addEventListener("click",()=>{fn(b);save();renderCook()}));
  el.querySelector("#ckClose").addEventListener("click",closeCook);const ce=el.querySelector("#ckEnd");ce&&ce.addEventListener("click",()=>{closeCook();const p=document.getElementById("portionBox");show("piano");p.scrollIntoView()});
  el.querySelectorAll("[data-st]").forEach(d=>d.addEventListener("toggle",()=>{openStep=d.open?d.dataset.st:openStep===d.dataset.st?null:openStep}));
  on("[data-done]",b=>{C.done[b.dataset.done]=Date.now();C.timers=C.timers.filter(t=>t.key!==b.dataset.done)});on("[data-undo]",b=>{delete C.done[b.dataset.undo]});
  on("[data-start]",b=>{C.timers.push({key:b.dataset.start,end:Date.now()+b.dataset.min*60000})});on("[data-more]",b=>{const t=timer(b.dataset.more);t.end=Math.max(t.end,Date.now())+300000;t.rung=false});
  on("#ckReset",()=>{S.cook={ws:S.weekStart,start:Date.now(),done:{},timers:[]}});tickClock()}
function tickClock(){const c=document.getElementById("cookClock");if(c&&S.cook)c.textContent=fmtT(Math.floor((Date.now()-S.cook.start)/60000))}
