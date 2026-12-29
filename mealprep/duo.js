/* ============ CUCINA PER DUE ============
 a = chi ha il profilo principale (S.profile), b = l'altra persona (S.partner).
 Un pasto ha una base e un contorno in comune e uno o due piatti principali:
   m = piatto di a (o di tutti e due), q = piatto diverso di b (null se mangiano uguale).
 Il generatore fa coincidere i pasti in cui a mangia pesce con quelli in cui b mangia carne:
 così i pasti "a bivio" sono il meno possibile e tutto il resto si cucina una volta sola. */
function blankPartner(){return{on:true,name:"",from:null,confirmed:false,diet:"onnivora",carbs:"normali",allergies:[],spicy:"poco",likes:{},
  nums:{mode:"manual",kcal:2300,pmin:95,pmax:125,size:"grandi",body:{sex:"m",age:"",weight:"",height:"",act:"light",goal:"keep"}},
  meat:2,red:1,fish:"poco",snacks:true,cooks:2,pat:{a:Array(10).fill(true),b:Array(10).fill(true)}}}
function fixPartner(p){if(!p)return null;const b=blankPartner(),o={...b,...p};o.nums={...b.nums,...(p.nums||{})};o.nums.body={...b.nums.body,...((p.nums||{}).body||{})};o.likes={...(p.likes||{})};o.allergies=[...(p.allergies||[])];
  o.pat={a:(p.pat&&p.pat.a)||b.pat.a,b:(p.pat&&p.pat.b)||b.pat.b};return o}
let PB=null,PFB={fm:1,fb:1},TB={kcal:2300,pmin:95,pmax:125},SFB=1;
function applyPartner(){const p=S.partner;if(!p||!p.on||!S.profile){PB=null;return}
  PB={...S.profile,partner:true,name:p.name,diet:p.diet,carbs:p.carbs||"normali",allergies:p.allergies||[],spicy:p.spicy,likes:p.likes||{},nums:p.nums,snacks:S.profile.snacks!==false&&p.snacks!==false};
  TB=targetsOf(PB);PFB=portionFactors(TB,PB.carbs);if(PB.carbs==="normali"&&PFB.fm<1){const mk=(TB.kcal*.783-224)/2;PFB={fm:1,fb:r05(clampN((mk-400)/193,.5,2.4))}}SFB=clampN(Math.round(TB.kcal/KCAL_TARGET*4)/4,.75,1.75)}
const isDuoAt=ws=>!!(PB&&S.partner&&S.partner.on&&ws&&ws>=(S.partner.from||""));
const duoOn=()=>isDuoAt(S.weekStart);
const nameA=()=>(S.profile&&S.profile.name)||(GUEST?"Lei":"Tu");
const nameB=()=>(S.partner&&S.partner.name)||"Partner";
const nameOfW=w=>w==="b"?nameB():nameA();
const profOf=w=>w==="b"?PB:S.profile;
const numsOf=w=>{const P=profOf(w);return!P||!P.nums||P.nums.mode!=="none"};
const isMeat=r=>itemCats(r).has("carne");
const isFish=r=>{const c=itemCats(r);return c.has("pesce")||c.has("crostacei")};
const isRed=r=>mainFam(r)==="carne rossa"||r.id==="chili";
/* il pesce per b: "mai", "poco" (al massimo un pasto, mai quello azzurro) o "si" */
function canB(r){if(!PB||!allowed(r,PB))return false;if(!isFish(r))return true;const f=S.partner.fish;return f==="si"||(f==="poco"&&!r.oily&&!/sgombr|sardin|alic|acciug/.test(norm(ingNames(r).join(" "))))}
function whyNotB(r){const w=whyNot(r,PB);if(!w.length&&!canB(r))w.push({k:"fish",t:S.partner.fish==="mai"?"è pesce":"è pesce azzurro"});return w}
const fits=r=>allowed(r)||(!!PB&&canB(r));
function whoFor(r){return(allowed(r)?"a":"")+(PB&&canB(r)?"b":"")}
/* ---- chi c'è a tavola ---- */
function eats(s,i,m,w){if(!planned()[m])return false;if(!duoOn())return w==="a";if(s&&s.w)return s.w.includes(w);return!!S.partner.pat[w][i*2+(m==="c"?1:0)]}
const eaters=(s,i,m)=>["a","b"].filter(w=>eats(s,i,m,w));
function dayIdx(d,i){if(typeof i==="number")return i;if(typeof d.i==="number")return d.i;return Math.max(0,(S.week||[]).indexOf(d))}
const mainIdOf=(s,w)=>w==="b"&&s.q?s.q:s.m;
function mainOf(s,w){const id=mainIdOf(s,w);if(id&&R(id))return R(id);const k=s.k&&R(s.k);return k&&k.role==="main"&&!(w==="b"&&s.q)?k:null}
function eatsBase(s,w){if(!s.b)return false;if(!duoOn())return true;const b=R(s.b);if(!b)return false;const mm=mainOf(s,w);return!(mm&&mm.withBase)&&(w==="a"?allowed(b):allowed(b,PB))}
const pfW=(r,w)=>w==="b"?(r.role==="main"?PFB.fm:r.role==="base"?PFB.fb:1):pf(r);
/* ogni ricetta usata in un pasto, con chi la mangia e quante porzioni "di ricetta" servono (eq) */
function slotUses(s,i,m){const out=[];const ws=eaters(s,i,m);const push=(id,k,w)=>{const r=id&&R(id);if(!r)return;const e=out.find(x=>x.r===r&&x.k===k);const f=pfW(r,w);if(e){e.who+=w;e.eq+=f}else out.push({r,k,who:w,eq:f})};
  ws.forEach(w=>{push(mainIdOf(s,w),"m",w);if(eatsBase(s,w))push(s.b,"b",w);push(s.s,"s",w)});return out}
const kEaters=(s,i,m)=>{const k=s.k&&R(s.k);if(!k)return 0;return eaters(s,i,m).filter(w=>!(k.role==="main"&&w==="b"&&s.q)).length};
/* di quanto moltiplicare la ricetta: da soli a "teglie" intere, in due a quarti di ricetta */
function batchScale(r,list){if(!duoOn())return Math.ceil(list.length/Math.max(1,r.portions))*pf(r);const need=list.reduce((a,x)=>a+x.eq,0);return Math.max(.5,Math.ceil(need/r.portions*4-.12)/4)}
function leftoverOf(r,list){if(!duoOn()){const b=Math.ceil(list.length/Math.max(1,r.portions));return b*r.portions-list.length}return Math.floor(batchScale(r,list)*r.portions-list.reduce((a,x)=>a+x.eq,0)+.15)}
function scaleIng(i,m){if(/^\s*\d*\s*(rotol|bustin)|^\s*\d+\s*$/.test(i.q||"")&&/uov|brise|brisé|sfoglia|lievito|limon|aranc|mel[ae]|cotechino/.test(norm(i.n)+i.n)){const p=parseQ(i.q);if(p){const n=Math.ceil(p.n*m-.2);return`${n} ${p.u}`.trim()}}return niceScale(i.q,m)}
/* più dosi, più tempo di mani: non il doppio, circa un terzo in più ogni volta */
function taskTimes(r,list){const e=effTimes(r);if(!duoOn()||!list)return e;const m=batchScale(r,list);return{...e,prep:Math.max(e.prep?5:0,Math.round(e.prep*(.7+.3*m)/5)*5)}}

/* ---- numeri della settimana per ciascuno ---- */
function weekMeat(week=S.week){let n=0,red=0;const g=[];(week||[]).forEach((d,i)=>["p","c"].forEach(m=>{const s=d[m];if(!eats(s,i,m,"b"))return;const r=mainOf(s,"b");if(r&&isMeat(r)){n++;if(isRed(r))red++;g.push({i,m,r})}}));return{n,red,g}}
function weekSplit(week=S.week){let same=0,fork=0,solo=0;const map=[];(week||[]).forEach((d,i)=>["p","c"].forEach(m=>{const s=d[m],e=eaters(s,i,m);let k="off";if(e.length===2){if(s.q&&s.q!==s.m){fork++;k="fork"}else{same++;k="same"}}else if(e.length===1){solo++;k=e[0]}map.push({i,m,k,s})}));return{same,fork,solo,map}}
function srcCount(week,w){const c={};week.forEach((d,i)=>["p","c"].forEach(m=>{if(!eats(d[m],i,m,w))return;const r=mainOf(d[m],w);if(r)c[mainFam(r)]=(c[mainFam(r)]||0)+1}));return c}

/* ============ GENERATORE PER DUE ============ */
function genDuo(weekStart,seed,opts,relax){
  const p=S.partner,P=S.profile,pl=planned(),month=addDays(weekStart,0).getMonth()+1,focus=opts.inv?2:1;
  const rnd=mulberry(seed*7919+Number(weekStart.replace(/-/g,"")));
  const dayOf=i=>Math.floor(i/2)+1,mOf=i=>i%2?"c":"p";
  const pins=opts.pins||[],wPin=i=>{const x=pins.find(z=>z.i===i&&z.w);return x?x.w:null};
  const E=Array.from({length:10},(_,i)=>{if(!pl[mOf(i)])return"";const w=wPin(i);return w!==null?w:["a","b"].filter(x=>p.pat[x][i]).join("")});
  const hist=histList(),prev=hist[0]||null,prevIds=new Set(prev?prev.ids:[]),prevKeys=new Set(prev?prev.keys:[]),prevFam=new Set(prev&&prev.families?prev.families:[]);
  const recent=new Map();hist.slice(0,3).forEach((h,k)=>h.ids.forEach(id=>recent.set(id,(recent.get(id)||0)+(3-k))));
  const T={a:dayT("a"),b:dayT("b")};
  const pool=S.recipes.filter(r=>inSeason(r,month)&&r.auto!==false),aOk=new Set(pool.filter(r=>allowed(r)).map(r=>r.id)),bOk=new Set(pool.filter(canB).map(r=>r.id));
  const A=r=>aOk.has(r.id),Bb=r=>bOk.has(r.id),mains=pool.filter(r=>r.role==="main");
  const fish=new Map(mains.map(r=>[r.id,isFish(r)])),meat=new Map(mains.map(r=>[r.id,isMeat(r)])),red=new Map(mains.map(r=>[r.id,isRed(r)]));
  const fishA=mains.filter(r=>A(r)&&fish.get(r.id)&&!meat.get(r.id)),meatB=mains.filter(r=>Bb(r)&&meat.get(r.id)&&(p.red>0||!red.get(r.id)));
  const veg=mains.filter(r=>A(r)&&Bb(r)&&!fish.get(r.id)&&!meat.get(r.id));
  const needBaseA=P.carbs!=="keto";
  const bases=pool.filter(r=>r.role==="base"&&(needBaseA?A(r)&&Bb(r):Bb(r))),sides=pool.filter(r=>r.role==="side"&&A(r)&&Bb(r));
  const keepSlot=()=>{const w=emptyWeek();pins.forEach(z=>{const d=w[dayOf(z.i)-1],m=mOf(z.i);if(z.keep)d[m]={...emptySlot(),...clone(z.keep)};else if(z.k)d[m].k=z.k;if(z.w)d[m].w=z.w});return w};
  const pinMap=new Map(pins.filter(z=>!z.off&&(z.keep||(z.k&&R(z.k)))).map(z=>[z.i,z]));
  const free=[];for(let i=0;i<10;i++)if(E[i]&&!pinMap.has(i))free.push(i);
  if(!free.length){const w=keepSlot();fillSnacks(w,month,rnd,false);return{week:w}}
  const failNote="Con i vostri due profili le ricette di stagione sono troppo poche per una settimana intera: guarda il profilo e allarga un vincolo.";
  if(veg.length<(relax?1:2))return{week:keepSlot(),note:failNote,failed:true};
  const pinnedMains=[...pinMap.values()].flatMap(z=>{const s=z.keep||{k:z.k};return["m","q","k"].map(k=>s[k]&&R(s[k])).filter(r=>r&&r.role==="main")});
  const invUse=new Map(pool.map(r=>[r.id,recipeInv(r)]));
  const wt=new Map(pool.map(r=>{const la=A(r)?likeW(r):1,lb=Bb(r)?likeW(r,PB):1;return[r.id,(r.fav?2.2:1)/(1+(recent.get(r.id)||0)*.6)*(r.role==="base"&&prevFam.has(r.family)?.35:1)*(1+invUse.get(r.id).sc*.6*focus)*Math.sqrt(la*lb)]}));
  const pick=(arr,ex)=>{const c=arr.filter(r=>!ex||!ex.has(r.id));if(!c.length)return null;const tot=c.reduce((a,r)=>a+wt.get(r.id),0);let x=rnd()*tot;for(const r of c){x-=wt.get(r.id);if(x<=0)return r}return c[c.length-1]};
  const ok=(r,i)=>dayOf(i)<=r.fridgeDays||r.freezer,lun=(r,i)=>i%2===1||lunchOk(r);
  const urgent=(S.inventory||[]).filter(it=>effPriority(it)==="breve"&&pool.some(r=>ingOf(r).some(x=>matchNames(it.name,x.n))));
  const wishes=[...new Set([...(S.wish&&S.wish.weekStart===weekStart?S.wish.ids:[]),...(opts.force||[])])].map(R).filter(r=>r&&r.role==="main"&&(allowed(r)||canB(r))&&!pinnedMains.includes(r));
  const wF=wishes.filter(r=>isFish(r)&&allowed(r)),wM=wishes.filter(r=>isMeat(r)&&canB(r)),wV=wishes.filter(r=>!wF.includes(r)&&!wM.includes(r)&&allowed(r)&&canB(r));
  const nA=free.filter(i=>E[i].includes("a")).length;
  const light=!!opts.light,lanes=laneCfg(P),B_=light?80:P.time||180,cooks=p.cooks||1,handCap=Math.round(B_*5/9*(cooks>1?1.8:1)),ovenCap=Math.round(B_*2/3);
  const pinFish=pinnedMains.some(r=>isFish(r)),pinMeat=[...pinMap.values()].filter(z=>{const s=z.keep;if(!s||!E[z.i].includes("b"))return false;const r=mainOf(s,"b");return r&&isMeat(r)}).length;
  // se da un paio di settimane la carne è solo bianca e un pasto di rossa è ammesso, lo si fa tornare
  const mh=hist.slice(0,2).filter(h=>h.meat),redDue=p.red>0&&mh.length===2&&mh.every(h=>!h.meat.red);
  const cand=[];
  const tries=relax?300:1600;
  for(let att=0;att<tries;att++){
    const ma=Array(10).fill(null),mb=Array(10).fill(null),used=[...pinnedMains];let lunchMiss=0,overlap=0,twin=null;
    const has=(i,w)=>E[i].includes(w),sameDay=(arr,i,r)=>arr[i%2?i-1:i+1]===r,near=(arr,i,r)=>(i>0&&arr[i-1]===r)||(i<9&&arr[i+1]===r);
    const clash=r=>!relax&&srcClash(r,used).length>0;
    const take=r=>{used.push(r);if(prevIds.has(r.id))overlap++};
    // 1. il pesce di a: due o tre pasti, prima dove mangia da sola
    const fl=[];if(fishA.length||wF.length){let nF=nA>=9?(rnd()<.6?3:2):nA>=5?2:nA>=3?1:0;if(pinFish)nF=Math.max(0,nF-2);
      const F=wF[0]||(nF?pick(fishA.filter(r=>!clash(r)&&(!P.goals.oily||pinFish||rnd()<.15||r.oily)))||pick(fishA.filter(r=>!clash(r))):null);
      if(F){take(F);const c=shuffle(free.filter(i=>has(i,"a")&&ok(F,i)),rnd).sort((x,y)=>(E[x]==="a"?0:1)-(E[y]==="a"?0:1)||(dayOf(x)<=F.fridgeDays?0:1)-(dayOf(y)<=F.fridgeDays?0:1));
        let shareLeft=canB(F)?(p.fish==="si"?9:1):0;
        for(const i of c){if(fl.length>=Math.max(nF,1))break;if(sameDay(ma,i,F)||(near(ma,i,F)&&rnd()<.7))continue;if(!lun(F,i)){if(rnd()<.8)continue;lunchMiss++}ma[i]=F;fl.push(i);if(has(i,"b")&&shareLeft>0&&!E[i].startsWith("b")){mb[i]=F;shareLeft--}}}}
    // 2. la carne di b, negli stessi pasti
    let nM=Math.max(0,Math.min(p.meat,free.filter(i=>has(i,"b")).length)-pinMeat);let redLeft=p.red,mCount=0;
    const putMeat=(M,n,slots)=>{let k=0;for(const i of slots){if(k>=n)break;if(!has(i,"b")||mb[i]||!ok(M,i)||sameDay(mb,i,M))continue;if(!lun(M,i)){if(rnd()<.8)continue;lunchMiss++}mb[i]=M;if(has(i,"a")&&!ma[i]&&A(M))ma[i]=M;k++}return k};
    if(nM>0&&(meatB.length||wM.length)){const M=wM[0]||(redDue&&rnd()<.6?pick(meatB.filter(r=>!clash(r)&&red.get(r.id))):null)||pick(meatB.filter(r=>!clash(r)));
      if(M){const n=red.get(M.id)?Math.min(nM,redLeft):nM;const tw=TWINS[M.id]&&veg.find(r=>r.id===TWINS[M.id]);
        if(n>0){take(M);const only=shuffle(free.filter(i=>E[i]==="b"),rnd);
          if(tw&&!clash(tw)&&rnd()<.5){twin=tw;take(tw);let k=putMeat(M,n,only);const c=shuffle(free.filter(i=>E[i].length===2&&!ma[i]&&!mb[i]&&ok(tw,i)),rnd);for(const i of c){if(k>=n)break;if(sameDay(ma,i,tw)||sameDay(mb,i,M)||!ok(M,i)||!lun(M,i)||!lun(tw,i))continue;ma[i]=tw;mb[i]=M;k++}mCount+=k}
          else mCount+=putMeat(M,n,[...only,...shuffle(fl.filter(i=>!mb[i]),rnd),...shuffle(free.filter(i=>E[i].length===2&&!ma[i]),rnd)]);
          if(red.get(M.id))redLeft-=n;const left=nM-n;
          if(left>0&&rnd()<.45){const M2=pick(meatB.filter(r=>!clash(r)&&!red.get(r.id)));if(M2){take(M2);mCount+=putMeat(M2,left,[...only.filter(i=>!mb[i]),...fl.filter(i=>!mb[i]),...shuffle(free.filter(i=>E[i].length===2&&!ma[i]),rnd)])}}}}}
    // 3. i piatti in comune
    const rem=free.filter(i=>(has(i,"a")&&!ma[i])||(has(i,"b")&&!mb[i]));
    const kS=Math.max(1,Math.min(4,Math.round(rem.length/(light?4:rnd()<.5?2.6:3.2))));const S_=twin?[twin]:[];
    wV.forEach(r=>{if(!S_.includes(r)){S_.push(r);take(r)}});
    const ex=new Set(S_.map(r=>r.id));let g=0;while(S_.length<Math.max(kS,2)&&g++<12){const r=pick(veg.filter(x=>!clash(x)),ex);if(!r)break;ex.add(r.id);if(prevIds.has(r.id)&&overlap>=1)continue;S_.push(r);take(r)}
    if(!S_.length)continue;
    const cnt=new Map();let bad=false,holes=0;
    for(const i of rem){let best=null;for(const r of S_){if(!ok(r,i))continue;const nA_=has(i,"a")&&!ma[i],nB_=has(i,"b")&&!mb[i];
        const sd=(nA_&&sameDay(ma,i,r))||(nB_&&sameDay(mb,i,r));if(sd&&!relax)continue;
        const c=(cnt.get(r)||0)*2.2+((nA_&&near(ma,i,r))||(nB_&&near(mb,i,r))?2.5:0)+(lun(r,i)?0:20)+(sd?30:0)-(!r.freezer?1.2:0)+rnd()*1.6;if(!best||c<best.c)best={c,r}}
      if(!best){if(relax){holes++;continue}bad=true;break}
      const r=best.r;if(!lun(r,i))lunchMiss++;cnt.set(r,(cnt.get(r)||0)+1);if(has(i,"a")&&!ma[i])ma[i]=r;if(has(i,"b")&&!mb[i])mb[i]=r}
    if(bad)continue;
    // 4. basi e contorni, uguali per tutti e due
    const mainsU=[...new Set([...ma,...mb].filter(Boolean))];let bL=[];
    if(bases.length){const okB=bases.filter(b=>!srcClash(b,mainsU).length);const okB1=okB.filter(b=>b.family!=="legumi");const b1=pick(okB1.length?okB1:okB);if(b1){const b2=pick(okB.filter(b=>b.family!==b1.family&&(b.family!=="legumi"||rnd()<.35)),new Set([b1.id]));bL=b2?[b1,b2]:[b1]}}
    const cooked=sides.filter(s=>s.equip!=="nessuno"),raw=sides.filter(s=>s.equip==="nessuno"),sx=new Set(),sL=[];const fw=s=>s.name.split(" ")[0];
    const s1=pick(cooked.length?cooked:sides);if(s1){sL.push(s1);sx.add(s1.id)}const s2=pick(raw.length?raw:sides,sx);if(s2){sL.push(s2);sx.add(s2.id)}
    const s3=pick(cooked.filter(s=>(!s1||(fw(s)!==fw(s1)&&(s.equip!==s1.equip||s.freezer)))),sx)||pick(sides.filter(s=>!s1||fw(s)!==fw(s1)),sx);if(s3)sL.push(s3);
    // punteggio della struttura
    const forks=free.filter(i=>E[i].length===2&&ma[i]!==mb[i]).length;
    let consec=0,over=0;[["a",ma],["b",mb]].forEach(([w,arr])=>{const c={};arr.forEach((r,i)=>{if(!r||!has(i,w))return;c[r.id]=(c[r.id]||0)+1;if(i&&arr[i-1]===r)consec++});Object.values(c).forEach(n=>over+=Math.max(0,n-3))});
    const fams=w=>new Set((w==="a"?ma:mb).filter(Boolean).map(mainFam)).size;
    const cooking=mainsU.filter(r=>!pinnedMains.includes(r));const single=cooking.filter(r=>{let e=0;for(let i=0;i<10;i++){if(ma[i]===r)e+=PF.fm;if(mb[i]===r&&has(i,"b"))e+=PFB.fm}return e<r.portions*.45}).length;
    const leg=arr=>arr.filter(r=>r&&/legumi|soia/.test(mainFam(r))).length;
    const fishN=fl.length+(pinFish?2:0),lent=Math.max(0,mainsU.filter(r=>r.ing.some(x=>/lenticch/.test(x.n))).length-1);
    const all=[...mainsU,...bL,...sL],usedInv=new Set();all.forEach(r=>(invUse.get(r.id)||{used:[]}).used.forEach(it=>usedInv.add(it)));
    const invB=[...usedInv].reduce((a,it)=>a+PR_W[effPriority(it)],0),urg=urgent.filter(it=>!usedInv.has(it)).length;
    const oily=mainsU.some(r=>r.oily)||pinnedMains.some(r=>r.oily);
    const twinF=twin?free.filter(i=>ma[i]===twin&&mb[i]&&mb[i]!==twin).length:0,cookN=cooking.length-(twinF?.7:0);
    const st=(forks-twinF)*5+twinF*2.2+Math.max(0,cookN-5)*14+Math.max(0,cookN-4)*3+(light?cookN*7+cooking.reduce((a,r)=>a+r.prepMin+r.cookMin*.4,0)*.25:0)+consec*3+over*8-(fams("a")+fams("b"))*3+single*(twin?2:5)+lunchMiss*20+Math.max(0,overlap-1)*8+(P.goals.oily&&fishA.some(r=>r.oily)&&!oily?22:0)
      +Math.max(0,nM-mCount)*2.5+Math.max(0,2-leg(ma))*3+Math.max(0,2-leg(mb))*4+lent*6+(urg*15-invB*6)*focus+bL.filter(b=>prevFam.has(b.family)).length*8-(twinF?6:0)-all.filter(r=>r.fav).length*2+all.reduce((a,r)=>a+(recent.get(r.id)||0),0)*1.5+holes*60-(redDue&&mainsU.some(r=>red.get(r.id))?13:0)+rnd()*2;
    cand.push({st,ma,mb,bL,sL,mainsU,holes})}
  if(!cand.length)return{week:keepSlot(),note:failNote,failed:true};
  cand.sort((x,y)=>x.st-y.st);
  let best=null;
  for(const c of cand.slice(0,110)){
    const week=keepSlot();
    for(const i of free){const d=dayOf(i),m=mOf(i),s=week[d-1][m],e=E[i];const a=c.ma[i],b=c.mb[i];if(e.includes("a")){s.m=a?a.id:null;if(e.includes("b")&&b&&b!==a)s.q=b.id}else s.m=b?b.id:null;
      const wantsB=(e.includes("a")&&a&&!a.withBase&&needBaseA)||(e.includes("b")&&b&&!b.withBase);
      if(wantsB&&c.bL.length)for(let t=0;t<c.bL.length;t++){const x=c.bL[(d+(m==="c"?1:0)+t)%c.bL.length];const lg=x.family==="legumi"&&[a,b].some(r=>r&&/legumi|soia/.test(mainFam(r)));if(ok(x,i)&&lun(x,i)&&!(lg&&t<c.bL.length-1)){s.b=x.id;break}}
      for(let t=0;t<c.sL.length;t++){const x=c.sL[(d+(m==="p"?1:0)+t)%c.sL.length];if(ok(x,i)&&lun(x,i)){s.s=x.id;break}}}
    fillSnacks(week,month,rnd,false);const boosts=addBoosters(week,rnd);
    const items=aggregate(week,[],[]),keys=new Set(items.filter(x=>x.r!=="Basi").map(x=>x.k)),sim=prev?jaccard(keys,prevKeys):0;if(prev&&sim>.6&&!relax)continue;
    const plants=plantsOf(items).set.size,cost=costOf(items),u=usage(week);
    const sun=Object.keys(u).map(R).filter(r=>r.prepMin||r.cookMin).map(r=>({r,e:taskTimes(r,u[r.id])}));
    const ov=sun.filter(x=>x.e.equip==="forno"||x.e.equip==="air"),temps=new Set(ov.map(x=>x.r.temp)).size,ovenMin=ov.reduce((a,x)=>a+x.e.cook,0),handMin=sun.reduce((a,x)=>a+x.e.prep,0),fireMin=sun.filter(x=>x.e.equip==="fuochi").reduce((a,x)=>a+x.e.cook,0),fires=lanes.nb+(lanes.robot?1:0);
    let nutPen=0;["a","b"].forEach(w=>week.forEach((d,i)=>{const n=dayNut(d,w,i),t=dayT(w,i);if(!t.k)return;nutPen+=Math.abs(n.k-t.k)/45+Math.max(0,t.pmin-n.p)*.8+Math.max(0,n.p-t.pmax-10)*.15+(t.carb?Math.max(0,n.c-t.carb)*.6:0)}));
    const score=c.st+nutPen+boosts*1.2-Math.min(plants,38)*2.6+Math.max(0,sun.length-(cooks>1?10:8))*10+(light?sun.length*6+(handMin+ovenMin+fireMin*.5)*.25:0)+Math.max(0,temps-2)*10+Math.max(0,ovenMin-ovenCap)*.25+Math.max(0,handMin-handCap)*.4+Math.max(0,fireMin-fires*B_*.7)*.2+sim*20+(cost.min+cost.max)/2*.22;
    if(!best||score<best.score)best={score,week,sim,holes:c.holes}}
  if(!best)return{week:keepSlot(),note:failNote,failed:true};
  if(best.holes)best.note=`Con i vostri profili ${best.holes===1?"un pasto resta vuoto":`${best.holes} pasti restano vuoti`}: allarga un vincolo dal profilo.`;
  return best;
}
/* "Voglio farla questa settimana" in due */
function putInWeekDuo(r){const w=whoFor(r),pl=planned();const slots=[];S.week.forEach((d,i)=>["p","c"].forEach(m=>{const s=d[m];if(pl[m]&&!s.lock&&s.m)slots.push({s,i,m,e:eaters(s,i,m).join(""),day:i+1})}));
  const okS=x=>x.day<=r.fridgeDays||r.freezer;let use=[],rep=null;const wished=new Set(S.wish.ids);
  if(w==="b"){const lk=S.week.reduce((a,d,i)=>a+["p","c"].filter(m=>d[m].lock&&eats(d[m],i,m,"b")&&mainOf(d[m],"b")&&isMeat(mainOf(d[m],"b"))).length,0);const n=isMeat(r)?Math.max(1,(isRed(r)?S.partner.red:S.partner.meat)-lk):2;
    const meatS=slots.filter(x=>x.e.includes("b")&&okS(x)&&mainOf(x.s,"b")&&isMeat(mainOf(x.s,"b"))),fork=slots.filter(x=>x.e==="ab"&&okS(x)&&x.s.q),fishS=slots.filter(x=>x.e==="ab"&&okS(x)&&isFish(R(x.s.m))),rest=slots.filter(x=>x.e.includes("b")&&okS(x));
    use=[...new Set([...meatS,...fork,...fishS,...rest])].slice(0,n);if(!use.length)return null;rep=mainOf(use[0].s,"b");meatS.filter(x=>!use.includes(x)&&isMeat(r)&&meatS.length>n).forEach(x=>{if(x.s.q)x.s.q=null});
    use.forEach(x=>{if(x.e==="b")x.s.m=r.id;else x.s.q=r.id===x.s.m?null:r.id})}
  else{const by=new Map();slots.filter(x=>x.e.includes("a")&&okS(x)&&!wished.has(x.s.m)).forEach(x=>{if(!by.has(x.s.m))by.set(x.s.m,[]);by.get(x.s.m).push(x)});
    const sc=([k,l])=>{const x=R(k);return(x&&srcClash(r,[x]).length?-100:0)+(isFish(x)===isFish(r)?-20:0)+(x.oily&&!r.oily?30:0)+Math.abs(l.length-3)};
    const o=[...by.entries()].sort((a,b)=>sc(a)-sc(b))[0];if(!o)return null;rep=R(o[0]);use=o[1].slice(0,3);
    use.forEach(x=>{if(w==="a"&&x.e==="ab"&&!x.s.q&&canB(rep))x.s.q=rep.id;x.s.m=r.id;if(x.s.q===r.id)x.s.q=null})}
  use.forEach(x=>{const e=eaters(x.s,x.i,x.m);const need=e.some(y=>{const z=mainOf(x.s,y);return z&&!z.withBase});if(!need)x.s.b=null});
  addBoosters(S.week,mulberry(hashStr(S.weekStart+r.id)));save();return{replaced:rep,n:use.length}}

/* ============ QUESTA SETTIMANA E LA PROSSIMA ============
 S tiene la settimana che si sta guardando; S.alt l'altra (stessi campi). */
const WEEK_KEYS=["week","weekStart","seed","have","addons","wish"];
const packWeek=()=>{const o={};WEEK_KEYS.forEach(k=>o[k]=S[k]);o.snap=weekSnap();return o};
const unpackWeek=o=>WEEK_KEYS.forEach(k=>S[k]=o[k]===undefined?null:o[k]);
function weekSnap(){return{weekStart:S.weekStart,ids:[...new Set([...Object.keys(usage()),...weekMains(S.week).map(r=>r.id)])],keys:[...shopKeys(S.week)],families:[...weekFamilies(S.week)],meat:duoOn()?weekMeat():null}}
function swapWeek(){if(!S.alt)return;const a=packWeek(),b=S.alt;S.alt=null;unpackWeek(b);S.have=S.have||[];S.addons=S.addons||[];S.alt=a;save()}
/* in S la settimana più vicina */
function orderWeeks(){if(S.alt&&S.alt.weekStart<S.weekStart)swapWeek()}
const isNextView=()=>!!(S.alt&&S.alt.weekStart<S.weekStart);
/* storico visto dalla settimana in S: se è la prossima, quella prima è in S.alt */
function histList(){return isNextView()&&S.alt.snap?[S.alt.snap,...S.history]:S.history}
const prevInfo=()=>histList()[0]||null;
function planNext(){orderWeeks();if(S.alt)return;const ws=iso(addDays(S.weekStart,7));S.alt=packWeek();S.weekStart=ws;S.week=emptyWeek();S.seed=1;S.have=[];S.addons=[];S.wish=null;const g=generateWeek(ws,1);S.week=g.week;save();return g}
/* accende la cucina per due dal lunedì indicato; la settimana prima resta com'è */
function startDuo(from,partner){S.partner=fixPartner({...blankPartner(),...(S.partner||{}),...(partner||{}),on:true,from});applyProfile();orderWeeks();let g=null;
  if(S.weekStart>=from){S.alt=null;S.seed=(S.seed||1)+1;g=generateWeek(S.weekStart,S.seed,{pins:pinsOf(S.week)});S.week=g.week;S.have=[]}
  else{S.alt=null;const back=S.weekStart;g=planNext();if(S.weekStart!==back)swapWeek()}
  save();return g}
