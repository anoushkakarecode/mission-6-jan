(function(){
const GOAL_MS = 12*3600e3, RUN_START = "2026-12-01", LS = "mission6jan.v1", LSCHAT = "mission6jan.chat";
const $ = id => document.getElementById(id);

const QUOTES = {
  sweet: [
    "Tujhse hoga. Ek ek ghanta, ek ek eent. 3 Jan ko poora ghar khada milega.",
    "Thakan ho rahi hai? Paani pi, lambi saans le, aur wapas aa. Proud of you.",
    "Perfect nahi chahiye aaj. Bas present reh. Baithe rehna hi jeet hai.",
    "Future you on exam day is already thanking you for this exact hour.",
    "Small chapters, steady hands. You're doing better than you think.",
    "Ek page aur. Bas ek. Phir dekhte hain.",
    "Hard days count double. Aaj bhi count ho raha hai.",
    "Consistency beats intensity. Aur tere paas dono hain.",
    "Result wala din door nahi. Ghar pe sabki smile tere haath mein hai.",
    "Dimaag aaj sponge hai. Bhigo de usko.",
    "Showing up was the hard part. Done. Ab bas flow mein reh.",
    "Mujhe tujhpe poora bharosa hai. Ab tujhe bhi karna padega."
  ],
  tough: [
    "Apni life se nikalna hai ya aise hi lifetime below avg logo ke beech khud ko best samajhna hai?",
    "Motivation nahi aayega. Discipline lekar aa.",
    "Phone utha ke kya milega? Do minute ki khushi, do saal ka pachtawa.",
    "12 ghante ka vaada kiya tha. Bolna aasaan tha na? Ab nibha.",
    "Sab mehnat kar rahe hain. Bina padhe aaj tak kaun nikla hai?",
    "Excuses ki list lambi hai, syllabus usse bhi lamba. Ek choose kar.",
    "Neend exam ke baad. Abhi focus.",
    "Tera competition abhi padh raha hai. Aur yahan quotes padhe ja rahe hain.",
    "Comfort zone mein koi rank nahi milti.",
    "Thakna allowed hai. Rukna nahi.",
    "Aaj ka kaam kal pe dala toh kal do din ka kaam. Math simple hai.",
    "Jitna dard abhi, utni khushi result pe. Deal?"
  ],
  toxic: [
    "Wow, break pe break. Exam bhi break mein de dena.",
    "Itna scroll kiya hai aaj, thumb ka selection toh pakka hai.",
    "Rishtedaar abhi se practice kar rahe hain: 'beta, result kab aa raha hai?'",
    "Sharma ji ka beta 14 ghante kar raha hai. Bas bata raha hoon.",
    "12 ghante ka promise, 3 ghante ka kaam. Politics join kar le.",
    "Syllabus khatam nahi hoga, time zaroor khatam ho jayega.",
    "Haan haan, 5 minute aur. Wahi 5 minute jo 2 ghante ke hote hain.",
    "Yeh padhai nahi, padhai ka trailer chal raha hai.",
    "Pause button se dosti gehri hai, books se rishta kamzor.",
    "Bistar dushman hai aur use gale lagaya ja raha hai. Wah.",
    "Average logon ki bheed mein ek seat khali hai. Reserve kar doon?",
    "Yeh timer bhi tujhse zyada kaam kar raha hai."
  ]
};
const EVENTS = {
  start: {sweet:"Chal shuru! Har minute count ho raha hai.", tough:"Finally. Ab beech mein uthna mat.", toxic:"Oh wow, aaj padhai bhi hogi? Itihaas ban raha hai."},
  pause: {sweet:"Chhota break theek hai. Jaldi wapas aana.", tough:"Pause kiya hai, quit nahi. Yaad rakhna.", toxic:"Haan haan, 5 minute. Wahi wale 5 minute na?"},
  brk:   {sweet:"Focus block done! Screen se door, paani pi, thoda stretch kar.", tough:"Block khatam. Break le, par break ka bhi timer chal raha hai.", toxic:"Break mil gaya. Ab dekhte hain yeh 10 minute ka hota hai ya 2 ghante ka."},
  back:  {sweet:"Break over. Chal, agla block. Tujhse hoga.", tough:"Break khatam. Start dabao. Abhi.", toxic:"Break khatam. Haan, wahi Start button jo aaj kam dabaya gaya hai."},
  done:  {sweet:"12 ghante DONE. Aaj ka vaada nibha diya. Legend.", tough:"12 done. Aisa hi kal bhi. Aur parson bhi.", toxic:"12 ghante?! Sharma ji ka beta bhi shocked hai."}
};
const MOUTH = {sweet:"M50 104 Q60 114 70 104", tough:"M51 107 L69 107", toxic:"M50 108 Q62 101 72 106"};
const BROWS = {sweet:"M42 79 L54 79 M66 79 L78 79", tough:"M42 79 L54 82 M66 82 L78 79", toxic:"M42 75 L55 83 M65 83 L78 75"};

/* ---------- state ---------- */
function defaults(){ return {v:1, examDate:"2027-01-03", days:{}, running:null, subjects:["Theory","Practice questions","Revision","Mock test"], curSubj:"Theory", missions:[], tone:"auto", pomo:{on:true,focus:50,brk:10}, breakUntil:0, updatedAt:0}; }
let S = defaults();
try { const raw = localStorage.getItem(LS); if (raw) S = Object.assign(defaults(), JSON.parse(raw)); } catch(e){}
if(S.examDate==="2027-01-06" && !S.examMoved){ S.examDate="2027-01-03"; S.examMoved=1; }   // exam is on 3 Jan, not 6 Jan

function changed(){
  S.updatedAt = Date.now();
  try { localStorage.setItem(LS, JSON.stringify(S)); setSync("Saved in this browser"); } catch(e){ setSync("Couldn't save: browser storage is blocked"); }
}
function setSync(t){ $("sync").textContent = t; }

/* Study day: it does NOT change at midnight. It only moves on when you press "End day"
   (or automatically if a whole calendar day was skipped without opening the page). */
const calKey = (d=new Date()) => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const parseDay = k => { const [y,m,d]=k.split("-").map(Number); return new Date(y,m-1,d,12); };
const DAY_CUTOFF_H = 5;  // 12am to 5am still counts as the previous calendar date
const wakeKey = () => calKey(new Date(Date.now()-DAY_CUTOFF_H*3600e3));
function shiftDay(k,n){ const d=parseDay(k); d.setDate(d.getDate()+n); return calKey(d); }
const dk = d => d ? calKey(d) : (S.studyDay || (S.studyDay = wakeKey()));
function day(k){ if(!S.days[k]) S.days[k]={ms:0,subj:{},goals:[]}; const d=S.days[k]; d.subj=d.subj||{}; d.goals=d.goals||[]; return d; }
function addMs(k,subj,ms){ if(ms<=0) return; const d=day(k); d.ms+=ms; d.subj[subj]=(d.subj[subj]||0)+ms; }
function rollover(){
  if(S.running) return;
  const w=wakeKey();
  if(w>=shiftDay(dk(),2)){ S.studyDay=w; S.breakUntil=0; changed(); }
}
function studied(k=dk()){ let ms=S.days[k]?S.days[k].ms:0; if(S.running && k===dk()) ms+=Date.now()-S.running.start; return ms; }
function subjToday(){ const k=dk(); const o=Object.assign({}, S.days[k]?S.days[k].subj:{}); if(S.running) o[S.running.subj]=(o[S.running.subj]||0)+(Date.now()-S.running.start); return o; }

/* ---------- formatting ---------- */
const pad=n=>String(n).padStart(2,"0");
function hms(ms){ ms=Math.max(0,ms); const s=Math.floor(ms/1000); return pad(Math.floor(s/3600))+":"+pad(Math.floor(s%3600/60))+":"+pad(s%60); }
function ms2(ms){ ms=Math.max(0,ms); const s=Math.ceil(ms/1000); return pad(Math.floor(s/60))+":"+pad(s%60); }
function hm(ms){ const m=Math.round(Math.max(0,ms)/60000); const h=Math.floor(m/60); return h?h+"h "+pad(m%60)+"m":m+"m"; }
const fmtDate = k => parseDay(k).toLocaleDateString("en-GB",{day:"numeric",month:"short"});

/* ---------- mood ---------- */
function expected(){ const s=parseDay(dk()); s.setHours(7,0,0,0); const h=(Date.now()-s)/3600e3; return Math.min(1,Math.max(0,h/16))*GOAL_MS; }
function autoMood(){ const diff=studied()-expected(); if(diff>=-30*60e3) return "sweet"; if(diff>=-2*3600e3) return "tough"; return "toxic"; }
const tone = () => S.tone==="auto" ? autoMood() : S.tone;
let lastQ = {};
function pick(t){ const arr=QUOTES[t]; let i; do { i=Math.floor(Math.random()*arr.length); } while(arr.length>1 && i===lastQ[t]); lastQ[t]=i; return arr[i]; }
function say(text, t){ t=t||tone(); $("bubble").textContent=text; setMood(t); lastSay=Date.now(); }
function setMood(t){ const m=$("mascot"); m.dataset.mood=t; $("mouth").setAttribute("d",MOUTH[t]); const b=$("brows"); b.setAttribute("d",BROWS[t]); b.setAttribute("opacity", t==="sweet"?"0":"1"); }
function event(name){ const t=tone(); say(EVENTS[name][t], t); }
let lastSay = Date.now();

/* ---------- audio ---------- */
let actx=null, src=null, gain=null, curSnd=null;
function ctx(){ if(!actx){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return null; actx=new C(); } if(actx.state==="suspended") actx.resume(); return actx; }
function chime(){ const c=ctx(); if(!c) return; [660,880,1320].forEach((f,i)=>{ const o=c.createOscillator(), g=c.createGain(); o.type="sine"; o.frequency.value=f; const t=c.currentTime+i*.18; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.18,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.6); o.connect(g).connect(c.destination); o.start(t); o.stop(t+.65); }); }
function noiseBuf(c,type){ const len=c.sampleRate*4, b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0); let last=0; for(let i=0;i<len;i++){ const w=Math.random()*2-1; if(type==="brown"){ last=(last+.02*w)/1.02; d[i]=last*3.5; } else d[i]=w*.5; } return b; }
function stopSnd(){ if(src){ try{src.stop();}catch(e){} src.disconnect(); src=null; } curSnd=null; document.querySelectorAll("[data-snd]").forEach(b=>b.setAttribute("aria-pressed","false")); }
function playSnd(type){
  const was=curSnd; stopSnd(); if(was===type) return;
  const c=ctx(); if(!c) return;
  src=c.createBufferSource(); src.buffer=noiseBuf(c,type==="brown"?"brown":"white"); src.loop=true;
  gain=gain||c.createGain(); gain.gain.value=$("vol").value/100*.6; gain.connect(c.destination);
  let node=src;
  if(type==="rain"){ const bp=c.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=1400; bp.Q.value=.4; const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=5000; node.connect(bp); bp.connect(lp); node=lp; }
  if(type==="white"){ const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=600; node.connect(lp); node=lp; }
  node.connect(gain); src.start(); curSnd=type;
  document.querySelector('[data-snd="'+type+'"]').setAttribute("aria-pressed","true");
}
$("vol").addEventListener("input",()=>{ if(gain) gain.gain.value=$("vol").value/100*.6; });
document.querySelectorAll("[data-snd]").forEach(b=>b.addEventListener("click",()=>playSnd(b.dataset.snd)));

/* ---------- wake lock ---------- */
let wake=null;
function holdWake(){ try{ navigator.wakeLock && navigator.wakeLock.request("screen").then(w=>wake=w).catch(()=>{}); }catch(e){} }
function dropWake(){ try{ wake && wake.release(); }catch(e){} wake=null; }

/* ---------- timer actions ---------- */
// minutes of a timed segment that fell between 5 am and 12 pm (for the morning quest)
function amPart(a,b){ const d=new Date(a); if(d.getHours()<DAY_CUTOFF_H) return 0; d.setHours(12,0,0,0); return Math.max(0, Math.min(b,+d)-a); }
function addSeg(r,n){ const d=day(dk()); addMs(dk(), r.subj, n-r.start); d.amMs=(d.amMs||0)+amPart(r.start,n); }
// a focus block = 45 min (or your Pomodoro length if shorter); a long unbroken run counts as several
const blockMs = () => Math.min(45,S.pomo.focus)*60e3;
const liveBlocks = d => (d.blocks||0) + (S.running ? Math.floor((Date.now()-S.running.blockStart)/blockMs()) : 0);
function start(){ if(S.running) return; const n=Date.now(); const d=day(dk()); if(!d.firstAt) d.firstAt=n; S.running={start:n, blockStart:n, subj:S.curSubj}; S.breakUntil=0; changed(); holdWake(); ctx(); event("start"); render(); }
function pause(silent){ const r=S.running; if(!r) return; const n=Date.now(); rollover(n); addSeg(r,n); const bl=Math.floor((n-r.blockStart)/blockMs()); if(bl>0){ const d=day(dk()); d.blocks=(d.blocks||0)+bl; } S.running=null; changed(); dropWake(); if(!silent) event("pause"); render(); }
$("startBtn").addEventListener("click",()=> S.running ? pause() : start());
$("subjSel").addEventListener("change",e=>{
  S.curSubj=e.target.value;
  if(S.running){ const n=Date.now(); rollover(n); addSeg(S.running,n); S.running.start=n; S.running.subj=S.curSubj; }
  changed(); render();
});
// take time back out of today (from the current subject first)
function removeMs(ms){
  const d=day(dk()), take=Math.min(ms, d.ms); if(take<=0) return 0;
  d.ms-=take; let rest=take;
  const order=[S.curSubj].concat(Object.keys(d.subj).filter(x=>x!==S.curSubj));
  for(const s of order){ const c=Math.min(rest, d.subj[s]||0); d.subj[s]=(d.subj[s]||0)-c; if(!d.subj[s]) delete d.subj[s]; rest-=c; if(!rest) break; }
  return take;
}
// after time is removed, undo milestones that no longer hold
function afterCut(){
  const d=day(dk());
  if(d.halfAt && studied()<6*3600e3) delete d.halfAt;
  if(studied()<GOAL_MS){ delete d.celebrated; delete d.doneAt; }
}
function logTime(dir){
  const h=Math.max(0,Math.round(+$("logH").value||0)), m=Math.max(0,Math.round(+$("logM").value||0));
  const ms=(h*60+m)*60e3;
  if(!ms){ $("logMsg").textContent="Enter hours or minutes first."; return; }
  const d=day(dk()), subj=S.curSubj;
  if(dir>0){ addMs(dk(), subj, ms); $("logMsg").textContent="Added "+hm(ms)+" to "+subj+"."; }
  else {
    if(S.running){ const n=Date.now(); rollover(n); addSeg(S.running,n); S.running.start=n; }  // count the running session first
    const take=removeMs(ms); if(!take){ $("logMsg").textContent="Nothing logged today to remove."; return; }
    $("logMsg").textContent="Removed "+hm(take)+".";
    afterCut();
  }
  $("logH").value=0; $("logM").value=0;
  changed(); render(); renderBars(); renderTop(); renderCal();
  if(dir>0) say(tone()==="toxic"?"Pehle se "+hm(studied())+"? Theek hai, maan liya. Ab baaki proof timer pe dikha.":tone()==="tough"?hm(studied())+" ho gaye. Aadha kaam baaki hai. Start dabao.":"Wah, "+hm(studied())+" already! Bas thoda aur, phir aaj ka vaada poora.");
}
$("logForm").addEventListener("submit",e=>{ e.preventDefault(); logTime(1); });
$("logSub").addEventListener("click",()=>logTime(-1));
["logH","logM"].forEach(id=>$(id).addEventListener("input",()=>{ $("logMsg").textContent=""; }));
function syncPomoInputs(){ $("pomoOn").checked=S.pomo.on; $("pomoF").value=S.pomo.focus; $("pomoB").value=S.pomo.brk; }
$("pomoOn").addEventListener("change",e=>{ S.pomo.on=e.target.checked; changed(); render(); });
$("pomoF").addEventListener("change",e=>{ S.pomo.focus=Math.min(180,Math.max(10,Math.round(+e.target.value||50))); e.target.value=S.pomo.focus; changed(); });
$("pomoB").addEventListener("change",e=>{ S.pomo.brk=Math.min(60,Math.max(2,Math.round(+e.target.value||10))); e.target.value=S.pomo.brk; changed(); });

/* ---------- tone + mascot ---------- */
document.querySelectorAll(".tone").forEach(b=>b.addEventListener("click",()=>{ S.tone=b.dataset.t; changed(); renderTones(); say(pick(tone())); }));
function renderTones(){ document.querySelectorAll(".tone").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.t===S.tone))); $("moodNote").textContent = S.tone==="auto" ? "Auto mode follows your pace" : "Tone locked"; }
$("mascot").addEventListener("click",()=>say(pick(tone())));

/* ---------- goals ---------- */
function renderGoals(){
  const d=day(dk()), ul=$("goals"); ul.textContent="";
  d.goals.forEach((g,i)=>{
    const li=document.createElement("li"); if(g.done) li.className="done";
    const cb=document.createElement("input"); cb.type="checkbox"; cb.checked=!!g.done; cb.id="goal"+i; cb.setAttribute("aria-label","Done: "+g.t);
    cb.addEventListener("change",()=>{ g.done=cb.checked; changed(); renderGoals(); questSweep(true); renderQuests(); if(cb.checked && d.goals.every(x=>x.done)) say(tone()==="toxic"?"Saare targets done? Kaun ho tum aur humare student ko kahan le gaye?":"Saare targets done. Yahi toh chahiye tha!", tone()); });
    const sp=document.createElement("span"); sp.textContent=g.t;
    const x=document.createElement("button"); x.className="x"; x.textContent="×"; x.setAttribute("aria-label","Remove "+g.t);
    x.addEventListener("click",()=>{ d.goals.splice(i,1); changed(); renderGoals(); });
    li.append(cb,sp,x); ul.append(li);
  });
  if(!d.goals.length){ const li=document.createElement("li"); li.innerHTML='<span class="muted">Add 3 to 5 things you want finished by tonight.</span>'; ul.append(li); }
  $("goalCount").textContent = d.goals.filter(g=>g.done).length+"/"+d.goals.length;
}
$("goalForm").addEventListener("submit",e=>{ e.preventDefault(); const v=$("goalIn").value.trim(); if(!v) return; day(dk()).goals.push({t:v,done:false}); $("goalIn").value=""; changed(); renderGoals(); });

/* ---------- missions: bigger goals with a deadline, plus a score log ---------- */
const dayDiff = (a,b) => Math.round((parseDay(b)-parseDay(a))/864e5);
const fmtShort = k => parseDay(k).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});
const r1 = x => Math.round(x*10)/10;
function mFmt(m,v){ return m.max ? r1(v)+"/"+m.max : String(r1(v)); }
function mPct(m,v){ return m.max ? v/m.max*100 : v; }
function mInfo(m){
  const today=dk(), total=dayDiff(m.start,m.due)+1, left=dayDiff(today,m.due)+1;  // days left, counting today
  const used=Math.min(total,Math.max(1,dayDiff(m.start,today)+1));
  const remain=Math.max(0,m.n-m.done), won=m.done>=m.n;
  const need=left>0?Math.ceil(remain/left):remain;
  const expect=Math.round(m.n*used/total*10)/10;                // where you'd be by tonight on an even pace
  let when, cls="";
  if(won){ when="Done"; cls="good"; }
  else if(left<=0){ when="Overdue by "+(1-left)+" day"+(left<0?"s":""); cls="bad"; }
  else if(left===1){ when="Due tonight"; cls="warn"; }
  else { when=left+" days left"; cls=left<=2?"warn":""; }
  return {total,left,used,remain,won,need,expect,when,cls,over:!won&&left<=0};
}
function mTrend(m){
  const xs=(m.scores||[]).map(s=>mPct(m,s.v)), n=xs.length;
  if(!n) return {n:0, verdict:"none"};
  const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
  const raw=m.scores.map(s=>s.v), last=raw[n-1], best=Math.max(...raw), worst=Math.min(...raw), mean=avg(raw);
  if(n<2) return {n,last,best,worst,mean,verdict:"few"};
  const k=Math.max(1,Math.min(3,Math.floor(n/2)));
  const early=avg(xs.slice(0,k)), recent=avg(xs.slice(-k));
  // least-squares slope, per attempt
  const mx=(n-1)/2, my=avg(xs); let num=0, den=0; xs.forEach((y,i)=>{ num+=(i-mx)*(y-my); den+=(i-mx)*(i-mx); });
  const slope=den?num/den:0, change=recent-early;
  const tol=m.max?4:Math.max(0.5,Math.abs(my)*0.05);           // 4 percentage points, or 5% of a raw score
  const verdict = change>tol||(slope*(n-1)>tol&&change>=0) ? "up" : change< -tol||(slope*(n-1)< -tol&&change<=0) ? "down" : "flat";
  const prev=raw[n-2];
  return {n,last,prev,best,worst,mean,early,recent,change,slope,verdict,k};
}
function mTrendText(m,tr){
  if(tr.verdict==="none") return "No scores yet. Add one after each attempt.";
  if(tr.verdict==="few") return "First score: "+mFmt(m,tr.last)+". One more and the trend shows up.";
  const unit=m.max?" pts":"", d=r1(Math.abs(tr.change));
  const span="first "+tr.k+" vs last "+tr.k;
  if(tr.verdict==="up") return "Growing: up "+d+(m.max?"%":unit)+" ("+span+"). Best "+mFmt(m,tr.best)+".";
  if(tr.verdict==="down") return "Dipping: down "+d+(m.max?"%":unit)+" ("+span+"). Best was "+mFmt(m,tr.best)+".";
  return "Flat: within "+d+(m.max?"%":unit)+" ("+span+"). Average "+mFmt(m,tr.mean)+".";
}
function sparkSvg(m){
  const ns="http://www.w3.org/2000/svg", svg=document.createElementNS(ns,"svg");
  const W=300, H=84, P=10; svg.setAttribute("viewBox","0 0 "+W+" "+H); svg.setAttribute("preserveAspectRatio","none");
  const xs=(m.scores||[]).map(s=>s.v), n=xs.length;
  svg.setAttribute("role","img");
  svg.setAttribute("aria-label", n ? "Scores: "+xs.map(v=>mFmt(m,v)).join(", ") : "No scores yet");
  const mk=(tag,attrs)=>{ const e=document.createElementNS(ns,tag); for(const a in attrs) e.setAttribute(a,attrs[a]); svg.append(e); return e; };
  if(!n){ const t=mk("text",{x:W/2,y:H/2+4,"text-anchor":"middle",fill:"var(--muted)","font-size":"12"}); t.textContent="Your score line appears here"; return svg; }
  let lo=m.max?0:Math.min(...xs), hi=m.max?m.max:Math.max(...xs);
  if(hi-lo<1e-9){ lo-=1; hi+=1; }
  const X=i=>n===1?W/2:P+i*(W-2*P)/(n-1), Y=v=>H-P-(v-lo)/(hi-lo)*(H-2*P);
  [0.5].forEach(f=>mk("line",{x1:P,x2:W-P,y1:Y(lo+(hi-lo)*f),y2:Y(lo+(hi-lo)*f),stroke:"var(--line)","stroke-dasharray":"3 4"}));
  if(n>1){
    const pts=xs.map((v,i)=>X(i)+","+Y(v)).join(" ");
    mk("polygon",{points:X(0)+","+(H-P)+" "+pts+" "+X(n-1)+","+(H-P),fill:"rgba(124,92,255,.14)"});
    mk("polyline",{points:pts,fill:"none",stroke:"var(--focus)","stroke-width":"2.5","stroke-linejoin":"round","stroke-linecap":"round","vector-effect":"non-scaling-stroke"});
    // trend line (least squares)
    const mx=(n-1)/2, my=xs.reduce((a,b)=>a+b,0)/n; let num=0,den=0; xs.forEach((y,i)=>{num+=(i-mx)*(y-my);den+=(i-mx)*(i-mx);});
    const sl=den?num/den:0, tr=mTrend(m).verdict;
    mk("line",{x1:X(0),y1:Y(my-sl*mx),x2:X(n-1),y2:Y(my+sl*mx),stroke:tr==="up"?"var(--ok)":tr==="down"?"var(--tough)":"var(--hype)","stroke-width":"1.5","stroke-dasharray":"5 4","vector-effect":"non-scaling-stroke",opacity:".9"});
  }
  const best=Math.max(...xs);
  xs.forEach((v,i)=>mk("circle",{cx:X(i),cy:Y(v),r:i===n-1?4.5:3,fill:v===best?"var(--hype)":"var(--focus)",stroke:"var(--card)","stroke-width":"1.5"}));
  return svg;
}
const MSAY = {
  first:{sweet:["Pehla score aa gaya: {s}. Yeh baseline hai, yahan se sirf upar.","{s} se shuruaat. Achha hai ki likh liya, ab growth dikhegi."], tough:["Baseline: {s}. Ab har attempt isse upar hona chahiye.","{s}. Noted. Agla isse kam nahi aana chahiye."], toxic:["{s}. Theek hai, ab pata chal gaya kahan se shuru kar rahe hain. Neeche mat jaana bas.","{s}. Starting point. Ab dekhte hain yeh rocket hai ya pathar."]},
  up:{sweet:["{p} se {s}! Badh raha hai, dekh. Yehi method chalu rakh.","{s}! Pichhli baar {p} tha. Dekha? Mehnat dikh rahi hai.","Upar gaya: {p} se {s}. Main sach mein khush hoon."], tough:["{p} se {s}. Achha. Ab isko normal bana, fluke nahi.","{s}. Upar hai. Ab yahi floor hai, isse neeche nahi.","Improvement: {p} se {s}. Celebrate baad mein, agla attempt abhi."], toxic:["{p} se {s}? Arey, improvement? Sharma ji ka beta nervous ho gaya.","{s}?! Score badh raha hai aur main roast dhoondh raha hoon. Mil nahi raha.","{p} se {s}. Rishtedaaron ko abhi mat batana, nazar lag jayegi."]},
  same:{sweet:["Phir se {s}. Steady hai, ab bas ek chhota push.","{s} dobara. Consistent hai, ab ek level upar chalein?"], tough:["{s} phir se. Same method, same result. Kuch badal.","{s} again. Plateau hai. Galtiyan dekh, tabhi aage badhega."], toxic:["{s} again. Copy paste score. Kuch naya try kar le.","Wahi {s}. Score bhi bore ho raha hai, tu nahi?"]},
  down:{sweet:["{p} se {s}, thoda gira. Koi baat nahi, galtiyan dekh, agla better hoga.","{s} aaya, pichhli baar {p}. Ek kharab attempt se kuch nahi badalta. Kya alag tha is baar?"], tough:["{p} se {s}. Gira hai. Analysis kar, kyun. Abhi, agla attempt se pehle.","{s}, {p} se neeche. Jaldi kiya ya samjha nahi? Pata kar, phir agla."], toxic:["{p} se {s}? Score bhi break pe chala gaya kya? Galtiyan check kar aur wapas aa.","{s}. {p} se neeche. Graph bhi sochta hai 'yeh kya ho raha hai'. Galtiyan dekh."]},
  won:{sweet:["Mission \"{t}\" complete! {n}/{n}. Proud of you, seriously."], tough:["\"{t}\": {n}/{n} done. Yahi chahiye tha. Agla mission."], toxic:["\"{t}\" poora?! {n}/{n}?! Kaun ho tum. Chal, aaj ka roast cancel."]}
};
const mLast={};
function mSay(kind,vars){ const arr=MSAY[kind][tone()]; let i=Math.floor(Math.random()*arr.length); if(arr.length>1&&i===mLast[kind]) i=(i+1)%arr.length; mLast[kind]=i; say(arr[i].replace(/\{(\w+)\}/g,(_,k)=>vars[k]!==undefined?vars[k]:"")); }
function mCheckWon(m,wasWon){
  const won=m.done>=m.n;
  if(won && !wasWon){ m.wonAt=dk(); mSay("won",{t:m.t,n:m.n}); confetti(); fanfare(); }
  if(!won) delete m.wonAt;
}
let mArm=null;
function renderMissions(){
  const box=$("missions"); box.textContent="";
  S.missions=S.missions||[];
  const list=S.missions.slice().sort((a,b)=>(a.done>=a.n)-(b.done>=b.n) || a.due.localeCompare(b.due));
  $("mCount").textContent = S.missions.length ? S.missions.filter(m=>m.done>=m.n).length+"/"+S.missions.length+" done" : "";
  if(!list.length){ const e=document.createElement("div"); e.className="mempty muted"; e.textContent="No missions yet. Try: \"MICA passages\", how many 10, in days 3, score out of 10."; box.append(e); return; }
  list.forEach(m=>{
    const I=mInfo(m), tr=mTrend(m);
    const card=document.createElement("article"); card.className="mission"+(I.won?" won":I.over?" over":"");
    // header
    const hd=document.createElement("div"); hd.className="mh";
    const h=document.createElement("h3"); h.textContent=m.t;
    const chip=document.createElement("span"); chip.className="chip "+I.cls; chip.textContent=I.when; chip.title="Due "+fmtShort(m.due);
    const x=document.createElement("button"); x.className="x"+(mArm===m.id?" armed":""); x.textContent="×";
    x.setAttribute("aria-label", mArm===m.id ? "Tap again to delete "+m.t : "Delete mission "+m.t);
    x.title = mArm===m.id ? "Tap again to delete" : "Delete";
    x.addEventListener("click",()=>{ if(mArm===m.id){ S.missions=S.missions.filter(y=>y.id!==m.id); mArm=null; changed(); } else { mArm=m.id; setTimeout(()=>{ if(mArm===m.id){ mArm=null; renderMissions(); } },4000); } renderMissions(); });
    hd.append(h,chip,x);
    // progress
    const pr=document.createElement("div"); pr.className="mprog";
    const num=document.createElement("span"); num.className="num"; num.textContent=m.done+"/"+m.n;
    const bar=document.createElement("div"); bar.className="mbar";
    const fill=document.createElement("i"); fill.style.width=Math.min(100,m.done/m.n*100)+"%";
    const mark=document.createElement("b"); mark.style.left="calc("+Math.min(100,I.expect/m.n*100)+"% - 1px)"; mark.title="Even pace: "+I.expect+" by tonight";
    bar.append(fill); if(!I.won) bar.append(mark);
    const steps=document.createElement("div"); steps.className="msteps";
    [["−",-1],["+1",1]].forEach(([lbl,dir])=>{ const b=document.createElement("button"); b.className="btn small"; b.type="button"; b.textContent=lbl; b.setAttribute("aria-label",(dir>0?"Add one to ":"Remove one from ")+m.t);
      b.addEventListener("click",()=>{ const was=m.done>=m.n; m.done=Math.max(0,m.done+dir); mCheckWon(m,was); changed(); renderMissions(); }); steps.append(b); });
    pr.append(num,bar,steps);
    const pace=document.createElement("div"); pace.className="mpace";
    if(I.won){ pace.classList.add("ok"); pace.textContent="Mission complete"+(m.wonAt?" on "+fmtShort(m.wonAt):"")+". Legend behaviour."; }
    else if(I.over){ pace.classList.add("bad"); pace.textContent=I.remain+" still to go and the deadline ("+fmtShort(m.due)+") has passed. Finish it today."; }
    else { const ahead=m.done>=I.expect; pace.classList.add(ahead?"ok":"bad");
      pace.textContent=(ahead?"On pace. ":"Behind the even pace ("+I.expect+" by tonight). ")+"Need "+I.need+"/day for "+I.left+" day"+(I.left>1?"s":"")+" to finish by "+fmtShort(m.due)+"."; }
    // scores
    const ch=document.createElement("div"); ch.className="mchart";
    ch.append(sparkSvg(m));
    const trow=document.createElement("div"); trow.className="mtrend";
    if(tr.n>=2){ const c=document.createElement("span"); c.className="chip "+tr.verdict; c.textContent=tr.verdict==="up"?"↑ Growing":tr.verdict==="down"?"↓ Dipping":"→ Flat"; trow.append(c); }
    const tt=document.createElement("span"); tt.className="muted"; tt.textContent=mTrendText(m,tr); trow.append(tt);
    ch.append(trow);
    if(tr.n){ const sc=document.createElement("div"); sc.className="mscores";
      m.scores.slice(-12).forEach(s=>{ const e=document.createElement("span"); if(s.v===tr.best) e.className="best"; e.textContent=mFmt(m,s.v); e.title=fmtShort(s.k); sc.append(e); });
      const u=document.createElement("button"); u.className="btn small"; u.type="button"; u.textContent="Undo last"; u.style.padding="2px 8px";
      u.addEventListener("click",()=>{ m.scores.pop(); const was=m.done>=m.n; m.done=Math.max(0,m.done-1); mCheckWon(m,was); changed(); renderMissions(); });
      sc.append(u); ch.append(sc); }
    const f=document.createElement("form"); f.className="madd";
    const inp=document.createElement("input"); inp.type="number"; inp.step="any"; inp.min="0"; if(m.max) inp.max=String(m.max);
    inp.placeholder=m.max?"Score out of "+m.max:"Score"; inp.setAttribute("aria-label","Score for "+m.t);
    const add=document.createElement("button"); add.className="btn small"; add.type="submit"; add.textContent="Log score";
    f.append(inp,add);
    f.addEventListener("submit",e=>{ e.preventDefault(); const v=parseFloat(inp.value); if(!isFinite(v)||v<0||(m.max&&v>m.max)){ inp.focus(); return; }
      const prev=m.scores.length?m.scores[m.scores.length-1].v:null, was=m.done>=m.n;
      m.scores.push({k:dk(),v,at:Date.now()}); m.done+=1;
      mCheckWon(m,was);
      if(!(m.done>=m.n && !was)) mSay(prev===null?"first":v>prev?"up":v<prev?"down":"same",{s:mFmt(m,v),p:mFmt(m,prev||0)});
      changed(); renderMissions(); questSweep(); renderQuests(); });
    card.append(hd,pr,pace,ch,f); box.append(card);
  });
}
$("mForm").addEventListener("submit",e=>{
  e.preventDefault();
  const t=$("mT").value.trim(); if(!t) return;
  const n=Math.max(1,Math.min(999,Math.round(+$("mN").value||1))), d=Math.max(1,Math.min(60,Math.round(+$("mD").value||1)));
  const mx=parseFloat($("mMax").value), start=dk();
  S.missions=S.missions||[];
  S.missions.push({id:Date.now().toString(36), t, n, start, due:shiftDay(start,d-1), max:isFinite(mx)&&mx>0?mx:null, done:0, scores:[]});
  $("mT").value=""; $("mMax").value="";
  say({sweet:"\""+t+"\": "+n+" in "+d+" din. Matlab roz lagbhag "+Math.ceil(n/d)+". Ho jayega, main track karunga.", tough:"\""+t+"\" lock. "+n+" in "+d+" din, roz "+Math.ceil(n/d)+". Koi extension nahi milega.", toxic:"\""+t+"\": "+n+" in "+d+" din. Likh diya hai, ab dekhte hain yeh mission hai ya sirf wish list."}[tone()]);
  changed(); renderMissions();
});
function missionSummary(){
  return (S.missions||[]).map(m=>{ const I=mInfo(m), tr=mTrend(m);
    return {t:m.t, done:m.done, n:m.n, max:m.max, due:fmtShort(m.due), left:I.left, need:I.need, won:I.won, over:I.over, onPace:m.done>=I.expect, expect:I.expect,
      scores:(m.scores||[]).map(s=>mFmt(m,s.v)), verdict:tr.verdict, last:tr.n?mFmt(m,tr.last):"", prev:tr.n>1?mFmt(m,tr.prev):"", best:tr.n?mFmt(m,tr.best):"", worst:tr.n?mFmt(m,tr.worst):"", mean:tr.n?mFmt(m,tr.mean):"",
      change:tr.n>1?r1(tr.change):0, pctScale:!!m.max, k:tr.k||0, trendText:mTrendText(m,tr)}; });
}

/* ---------- daily quests, XP and levels ---------- */
const H = 3600e3;
const hrOf = t => new Date(t).getHours();
function seeded(str){ let h=1779033703; for(const c of str) h=Math.imul(h^c.charCodeAt(0),3432918353)|0; return ()=>{ h=Math.imul(h^(h>>>16),2246822507); h=Math.imul(h^(h>>>13),3266489909); h^=h>>>16; return (h>>>0)/4294967296; }; }
function shuffled(arr,r){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const amLive = d => (d.amMs||0) + (S.running ? amPart(S.running.start, Date.now()) : 0);
const subjCount = () => Object.values(subjToday()).filter(ms=>ms>=20*60e3).length;
const activeMissions = () => (S.missions||[]).filter(m=>m.done<m.n);
// auto quests: progress is read from what the timer already knows. val() returns [have, need] or "missed"
const QAUTO = {
  am3:    {t:"3 hours before 12 pm",          g:"AM",  when:h=>h<9||h>=20,  val:(d)=>{ const v=amLive(d)/H; return v<3 && new Date().getHours()>=12 && wakeKey()===dk() ? "missed" : [v,3]; }, fmt:v=>r1(v)+"h"},
  blocks4:{t:"4 focus blocks of 45+ min",     g:"×4",  val:(d)=>[liveBlocks(d),4]},
  blocks6:{t:"6 focus blocks of 45+ min",     g:"×6",  val:(d)=>[liveBlocks(d),6]},
  subj3:  {t:"20+ min on 3 different subjects", g:"3S", val:()=>[subjCount(),3]},
  half:   {t:"6 hours done by 3 pm",          g:"6h",  when:h=>h<12||h>=20, val:(d)=>{ if(d.halfAt) return hrOf(d.halfAt)<15?[6,6]:"missed"; if(new Date().getHours()>=15 && wakeKey()===dk()) return "missed"; return [studied()/H,6]; }, fmt:v=>r1(v)+"h"},
  early:  {t:"Press Start before 8 am",       g:"8am", when:h=>h<7||h>=20,  val:(d)=>{ if(d.firstAt) return hrOf(d.firstAt)<8&&hrOf(d.firstAt)>=4?[1,1]:"missed"; return new Date().getHours()>=8&&wakeKey()===dk()?"missed":[0,1]; }},
  beat:   {t:"Beat yesterday's hours",        g:"↑",   ok:()=>studied(shiftDay(dk(),-1))>0, val:()=>[studied()/H, studied(shiftDay(dk(),-1))/H+1/60], fmt:v=>r1(v)+"h"},
  score:  {t:"Log a mission score today",     g:"✎",   ok:()=>activeMissions().length>0, val:()=>[(S.missions||[]).reduce((s,m)=>s+(m.scores||[]).filter(x=>x.k===dk()).length,0),1]},
  ten:    {t:"Hit 10 hours",                  g:"10h", val:()=>[studied()/H,10], fmt:v=>r1(v)+"h"},
  targets:{t:"Tick every target on your list (3+)", g:"✓", val:(d)=>[Math.min(d.goals.filter(x=>x.done).length, Math.max(3,d.goals.length)), Math.max(3,d.goals.length)]}
};
const QCHECK = {
  rev:   "Revise yesterday's notes for 20 min",
  err:   "Write 5 mistakes in your error log",
  pass:  "Read one passage or editorial, sum it up in 3 lines",
  words: "Learn 10 new words",
  teach: "Teach one concept out loud in 2 minutes",
  page:  "Make a one-page summary of a chapter",
  hard:  "Start the day with your hardest topic",
  walk:  "10-minute walk, no phone",
  water: "Drink 2 litres of water",
  plan:  "Plan tomorrow in 5 lines before sleeping",
  redo:  "Redo 5 questions you got wrong before",
  formula:"Write your weakest formulas or rules from memory"
};
const QDARE = {
  phone2:"Phone in another room until you've done 2 hours",
  q25:   "25 questions in 30 minutes, timer on",
  nopause:"2 hours straight without touching Pause",
  section:"One full timed section, exam conditions",
  social:"No social media until 12 hours are done",
  teach5:"Explain today's hardest topic out loud, like a teacher",
  wrong10:"Solve 10 questions you got wrong before",
  sprint:"50 questions before lunch"
};
const XP = {core:40, over:20, auto:30, check:20, mine:25, dare:60, clear:50, flame:100, mission:75, score:5};
const RANKS=["Spark","Ember","Kindle","Flicker","Blaze","Bonfire","Wildfire","Firestorm","Inferno","Phoenix","Solar Flare","Comet","Supernova","Starforge","Mission Ready"];
const xpFor = L => 50*L*(L-1);              // level 2 at 100 XP, 5 at 1000, 10 at 4500
function levelOf(xp){ let L=1; while(xp>=xpFor(L+1)) L++; return L; }
const rankOf = L => RANKS[Math.min(L,RANKS.length)-1]+(L>RANKS.length?" "+(L-RANKS.length+1):"");
function qGoal(){ return S.qGoal||50; }
function questSet(k){
  const d=day(k);
  if(!d.qset){
    const r=seeded("quests:"+k), h=new Date().getHours();
    const autos=shuffled(Object.keys(QAUTO),r).filter(id=>{ const q=QAUTO[id]; return (!q.when||q.when(h)) && (!q.ok||q.ok()); });
    const pick=[]; autos.forEach(id=>{ if(pick.length<3 && !(id.startsWith("blocks")&&pick.some(x=>x.startsWith("blocks")))) pick.push(id); });
    d.qset={auto:pick, check:shuffled(Object.keys(QCHECK),r).slice(0,2), dare:shuffled(Object.keys(QDARE),r)[0]};
    changed();
  }
  d.qc=d.qc||{}; d.qDone=d.qDone||{};
  // hours timed before block tracking existed: credit them as blocks once
  if(!d.blocksFix){ d.blocks=Math.max(d.blocks||0, Math.floor(d.ms/(Math.max(45,S.pomo.focus)*60e3))); d.blocksFix=1; changed(); }
  return d.qset;
}
// every quest for a day, with its live state
function questList(k=dk()){
  const d=day(k), set=questSet(k), out=[];
  const st=(id,kind,t,g,xp,have,need,fmt,extra)=>{ const missed=have==="missed"; const v=missed?0:have; out.push(Object.assign({id,kind,t,g,xp,have:v,need,missed,done:!missed&&v>=need-1e-9,fmt:fmt||(x=>String(Math.floor(x)))},extra||{})); };
  const qs=d.qs||0;
  st("qs","core","Solve "+qGoal()+" questions","Q",XP.core,qs,qGoal(),null,{over:qs>=2*qGoal()});
  (S.myQuests||[]).forEach(m=>st("my:"+m.id,"mine",m.t,"★",XP.mine, m.n?(d.qc["my:"+m.id]||0):(d.qc["my:"+m.id]?1:0), m.n||1, null, {counted:!!m.n, mid:m.id}));
  set.auto.forEach(id=>{ const q=QAUTO[id]; if(!q) return; const v=q.val(d); st(id,"auto",q.t,q.g,XP.auto, v==="missed"?"missed":v[0], v==="missed"?1:v[1], q.fmt); });
  set.check.forEach(id=>st(id,"check",QCHECK[id],"✓",XP.check,d.qc[id]?1:0,1));
  st("dare:"+set.dare,"dare",QDARE[set.dare],"!",XP.dare,d.qc["dare:"+set.dare]?1:0,1,null,{hidden:!d.dareSeen});
  return out;
}
function dayXp(k){
  const d=S.days[k]; if(!d) return 0;
  let xp=Math.floor(studied(k)/(6*60e3));                        // 10 XP per hour
  xp+=Math.floor((d.qs||0)/5);                                  // 1 XP per 5 questions
  if(d.qDone) xp+=Object.values(d.qDone).reduce((a,b)=>a+(+b||0),0);
  if(d.clearAt) xp+=XP.clear;
  if(studied(k)>=GOAL_MS) xp+=XP.flame;
  return xp;
}
function totalXp(){
  let xp=Object.keys(S.days).reduce((a,k)=>a+dayXp(k),0);
  (S.missions||[]).forEach(m=>{ xp+=(m.scores||[]).length*XP.score; if(m.done>=m.n) xp+=XP.mission; });
  return xp;
}
const QLINES = {
  sweet:["Quest done: {q}. +{xp} XP. Ek aur stamp!","{q}: ho gaya! +{xp} XP. Aise hi chal.","Dekha? {q} complete. Mujhe pata tha. +{xp} XP."],
  tough:["{q}: done. +{xp} XP. Agla quest.","Ek quest kam, {left} baaki. +{xp} XP. Ruk mat.","{q} complete. Theek. Ab baaki bhi. +{xp} XP."],
  toxic:["{q} done?! +{xp} XP. Sharma ji ka beta abhi level 1 pe hai.","Wah, {q}. +{xp} XP. Ab baaki bhi kar, ya ek se hi khush?","+{xp} XP. Rishtedaar bolenge 'gamer ban gaya'. Bolne de."]
};
const CLEARLINES = {
  sweet:"FULL CLEAR! Aaj ke saare quests done. +"+XP.clear+" bonus XP. Aaj tune khud ko proud kiya, seriously.",
  tough:"Full clear. Saare quests. +"+XP.clear+" XP. Yahi standard hai ab. Kal bhi.",
  toxic:"Full clear?! Saare quests?! Game bana diya padhai ko. Sharma ji ka beta resign kar raha hai. +"+XP.clear+" XP."
};
const LVLLINES = {
  sweet:"LEVEL {L}: {rank}! Dekh kitna aage aa gaya. Agla level bhi tera hai.",
  tough:"Level {L}: {rank}. Achha. Ab yeh level defend kar, roz.",
  toxic:"Level {L}, {rank}?! Rishtedaaron ko bata do, ab hum level wale log hain."
};
let qJust=null, qLine=0;
// note new completions, cheer once, give badges and level-ups
function questSweep(quiet){
  const k=dk(), d=day(k), list=questList(k);
  let fresh=[];
  list.forEach(q=>{
    if(q.done && !(q.id in d.qDone)){ d.qDone[q.id]=q.xp; fresh.push(q); }
    if(!q.done && (q.id in d.qDone) && q.kind!=="auto"){ delete d.qDone[q.id]; }   // un-ticked by hand
    if(q.id==="qs" && q.over && !("qs:over" in d.qDone)){ d.qDone["qs:over"]=XP.over; fresh.push({t:"Double goal: "+(2*qGoal())+" questions",xp:XP.over,id:"qs:over"}); }
    if(q.id==="qs" && !q.over && ("qs:over" in d.qDone)) delete d.qDone["qs:over"];
  });
  const core=list.filter(q=>q.kind!=="dare"), allDone=core.every(q=>q.done);
  let cleared=false;
  if(allDone && !d.clearAt){ d.clearAt=Date.now(); cleared=true; }
  if(!allDone && d.clearAt && core.some(q=>q.kind!=="auto"&&!q.done)) delete d.clearAt;
  if(fresh.length||cleared) changed();
  const L=levelOf(totalXp()), lvlUp = S.lvlSeen && L>S.lvlSeen;
  if(!S.lvlSeen || L>S.lvlSeen){ S.lvlSeen=L; changed(); }
  if(quiet) return;
  const t=tone();
  if(cleared){ say(CLEARLINES[t]); confetti(); fanfare(); }
  else if(lvlUp){ say(LVLLINES[t].replace("{L}",L).replace("{rank}",rankOf(L))); confetti(); fanfare(); const b=$("lvlBox"); b.classList.remove("up"); void b.offsetWidth; b.classList.add("up"); }
  else if(fresh.length){ const q=fresh[fresh.length-1], arr=QLINES[t]; qLine=(qLine+1)%arr.length;
    say(arr[qLine].replace("{q}",q.t).replace("{xp}",fresh.reduce((a,x)=>a+x.xp,0)).replace("{left}",core.filter(x=>!x.done).length)); chime(); }
  if(fresh.length) qJust=fresh.map(q=>q.id);
  const nb=checkBadges(); if(nb.length){ renderShelf(nb.map(b=>b.id)); if(!cleared&&!lvlUp){ say("Naya sticker: "+stickerNames(nb)+"! Sticker book mein dekh, mood board pe chipka de.","sweet"); } }
}
function renderQuests(){
  const k=dk(), d=day(k), list=questList(k), ul=$("quests"); ul.textContent="";
  list.forEach(q=>{
    const li=document.createElement("li"); li.className="quest"+(q.done?" done":"")+(q.missed?" missed":"")+(q.kind==="dare"?" dare":"")+(q.over?" over":"")+(qJust&&qJust.includes(q.id)?" just":"");
    const ic=document.createElement("span"); ic.className="qic"; ic.textContent=q.done&&q.kind!=="dare"?"✓":q.g;
    const body=document.createElement("div");
    const tt=document.createElement("div"); tt.className="qt";
    const meta=document.createElement("div"); meta.className="qm";
    const xp=document.createElement("span"); xp.className="xp"; xp.textContent="+"+q.xp+" XP"+(q.id==="qs"?" · double it for +"+XP.over:"");
    const ctl=document.createElement("div"); ctl.className="qc";
    if(q.kind==="dare" && q.hidden){
      tt.textContent="Agni's dare of the day"; meta.append("Hidden until you're brave enough. 2× XP.", xp);
      const b=document.createElement("button"); b.className="btn small"; b.type="button"; b.textContent="Reveal";
      b.addEventListener("click",()=>{ d.dareSeen=true; changed(); renderQuests(); say({sweet:"Aaj ka dare: "+q.t+". Tujhse hoga, mujhe pata hai.", tough:"Dare: "+q.t+". Bahana nahi chalega.", toxic:"Dare: "+q.t+". Dekhte hain himmat hai ya sirf reveal karne ka shauk tha."}[tone()]); });
      ctl.append(b);
    } else {
      tt.textContent=q.t;
      const status = q.missed ? "Missed today" : q.kind==="auto" ? (q.done?"Done":"Tracked automatically: "+q.fmt(Math.min(q.have,q.need))+" / "+q.fmt(q.need)) : (q.kind==="core"||q.counted) ? q.have+" / "+q.need+(q.over?" · double!":"") : (q.done?"Done":"Tick when done");
      meta.append(status, xp);
      if(q.kind==="core"||q.counted){
        const bar=document.createElement("div"); bar.className="qbar"; const i=document.createElement("i"); i.style.width=Math.min(100,q.have/q.need*100)+"%"; bar.append(i); body.append(tt,meta,bar);
        const steps = q.kind==="core" ? [[-5,"−5"],[1,"+1"],[5,"+5"],[10,"+10"]] : [[-1,"−"],[1,"+1"]];
        steps.forEach(([n,l])=>{ const b=document.createElement("button"); b.className="btn"; b.type="button"; b.textContent=l; b.setAttribute("aria-label",(n>0?"Add ":"Remove ")+Math.abs(n)+" for "+q.t);
          b.addEventListener("click",()=>{ if(q.kind==="core") d.qs=Math.max(0,(d.qs||0)+n); else d.qc[q.id]=Math.max(0,(d.qc[q.id]||0)+n); changed(); questSweep(); renderQuests(); });
          ctl.append(b); });
      } else if(q.kind!=="auto"){
        const b=document.createElement("button"); b.className="tick"; b.type="button"; b.textContent=q.done?"✓":""; b.setAttribute("aria-pressed",String(q.done)); b.setAttribute("aria-label",(q.done?"Untick ":"Tick ")+q.t);
        b.addEventListener("click",()=>{ d.qc[q.id]=!d.qc[q.id]; changed(); questSweep(); renderQuests(); });
        ctl.append(b);
      }
      if(q.kind==="mine"){ const x=document.createElement("button"); x.className="x"; x.type="button"; x.textContent="×"; x.title="Remove this daily quest"; x.setAttribute("aria-label","Remove daily quest "+q.t);
        x.addEventListener("click",()=>{ S.myQuests=S.myQuests.filter(m=>m.id!==q.mid); changed(); renderQuests(); }); ctl.append(x); }
    }
    if(!body.childNodes.length) body.append(tt,meta);
    li.append(ic,body,ctl); ul.append(li);
  });
  if(d.clearAt){ const c=document.createElement("li"); c.className="qclear"; c.textContent="Full clear · every quest done today · +"+XP.clear+" XP"; ul.append(c); }
  qJust=null;
  const core=list.filter(q=>q.kind!=="dare");
  $("qCount").textContent=core.filter(q=>q.done).length+"/"+core.length+(list.find(q=>q.kind==="dare"&&q.done)?" + dare":"");
  $("qCount").className="chip"+(d.clearAt?" good":"");
  renderLevel();
}
function renderLevel(){
  const xp=totalXp(), L=levelOf(xp), lo=xpFor(L), hi=xpFor(L+1);
  $("lvlNum").textContent=L; $("lvlRank").textContent=rankOf(L);
  $("lvlXp").textContent=xp+" / "+hi+" XP";
  $("lvlFill").style.width=Math.min(100,(xp-lo)/(hi-lo)*100)+"%";
  $("lvlToday").textContent="+"+dayXp(dk())+" XP today · "+(hi-xp)+" to "+rankOf(L+1);
}
$("myqForm").addEventListener("submit",e=>{
  e.preventDefault(); const t=$("myqT").value.trim(); if(!t) return;
  const n=Math.round(+$("myqN").value||0);
  S.myQuests=S.myQuests||[]; S.myQuests.push({id:Date.now().toString(36), t, n:n>1?Math.min(999,n):0});
  $("myqT").value=""; $("myqN").value=""; changed(); renderQuests();
  say({sweet:"Naya daily quest: \""+t+"\". Roz dikhega, roz XP milega.", tough:"\""+t+"\" ab roz ka kaam hai. Skip nahi.", toxic:"\""+t+"\" add ho gaya. Ab roz dekhenge kitni baar skip hota hai."}[tone()]);
});
$("qGoalIn").addEventListener("change",e=>{ S.qGoal=Math.max(5,Math.min(1000,Math.round(+e.target.value||50))); e.target.value=S.qGoal; changed(); questSweep(true); renderQuests(); });
function questSummary(){
  const list=questList(), d=day(dk()), xp=totalXp(), L=levelOf(xp);
  return {list:list.map(q=>({t:q.kind==="dare"&&q.hidden?"(hidden dare)":q.t, kind:q.kind, done:q.done, missed:q.missed, have:q.have, need:q.need})),
    qs:d.qs||0, qGoal:qGoal(), lvl:L, rank:rankOf(L), next:rankOf(L+1), xp, toNext:xpFor(L+1)-xp, today:dayXp(dk()), clear:!!d.clearAt};
}

/* ---------- subjects ---------- */
function renderSubjects(){
  const sel=$("subjSel"); sel.textContent="";
  S.subjects.forEach(s=>{ const o=document.createElement("option"); o.value=s; o.textContent=s; sel.append(o); });
  if(!S.subjects.includes(S.curSubj)) S.curSubj=S.subjects[0];
  sel.value=S.curSubj;
}
$("subjForm").addEventListener("submit",e=>{ e.preventDefault(); const v=$("subjIn").value.trim(); if(!v||S.subjects.includes(v)) return; S.subjects.push(v); $("subjIn").value=""; changed(); renderSubjects(); renderBars(); });
function renderBars(){
  const o=subjToday(), box=$("bars"); box.textContent="";
  const names=Array.from(new Set(S.subjects.concat(Object.keys(o))));
  const max=Math.max(3600e3, ...names.map(n=>o[n]||0));
  names.forEach(n=>{
    const row=document.createElement("div"); row.className="bar";
    const a=document.createElement("span"); a.textContent=n; a.style.overflow="hidden"; a.style.textOverflow="ellipsis"; a.style.whiteSpace="nowrap";
    const t=document.createElement("div"); t.className="track"; const i=document.createElement("i"); i.style.width=((o[n]||0)/max*100)+"%"; t.append(i);
    const v=document.createElement("span"); v.className="mono muted"; v.style.textAlign="right"; v.textContent=hm(o[n]||0);
    row.append(a,t,v); box.append(row);
  });
}

/* ---------- calendar + countdown ---------- */
$("examIn").addEventListener("change",e=>{ if(!e.target.value) return; S.examDate=e.target.value; changed(); renderCal(); renderTop(); });
function dayList(){ const out=[]; const d=parseDay(RUN_START), end=parseDay(S.examDate); let g=0; while(d<=end && g++<400){ out.push(dk(d)); d.setDate(d.getDate()+1); } return out; }
function renderTop(){
  const today=parseDay(dk()), exam=parseDay(S.examDate), start=parseDay(RUN_START);
  const left=Math.max(0,Math.round((exam-today)/864e5));
  $("daysLeft").textContent=left;
  $("examShort").textContent=exam.toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  const remainToday=Math.max(0,GOAL_MS-studied());
  const tank=Math.round(((left-1)*GOAL_MS+remainToday)/3600e3);
  $("hoursTank").textContent = left>0 ? "≈ "+Math.max(0,tank)+" study hours left in the tank" : "Exam day. You've got this.";
  const total=Math.max(1,Math.round((exam-start)/864e5)), dayN=Math.min(total,Math.max(1,Math.round((today-start)/864e5)+1));
  $("runFill").style.width=Math.min(100,(dayN-1+studied()/GOAL_MS)/total*100)+"%";
  $("runLeft").textContent="Day "+dayN+" of "+total;
}
const FLAME_SVG='<svg class="flame" viewBox="0 0 120 140" aria-hidden="true"><path d="M60 6 C70 30 98 44 98 84 C98 112 80 132 60 132 C40 132 22 112 22 84 C22 62 34 52 40 38 C44 52 50 56 54 58 C50 38 52 20 60 6Z" fill="#FFD166"/><path d="M60 52 C66 66 80 74 80 96 C80 112 70 122 60 122 C50 122 40 112 40 96 C40 82 50 74 54 62 C56 70 58 72 60 74 Z" fill="#FF9F6B"/></svg>';
const isFull = k => studied(k) >= GOAL_MS;
function streakAt(k){ let n=0, d=parseDay(k); while(dk(d)>=RUN_START && isFull(dk(d))){ n++; d.setDate(d.getDate()-1); } return n; }
function streakNow(){ const tk=dk(); return isFull(tk) ? streakAt(tk) : streakAt(shiftDay(tk,-1)); }
let selDay=null;
function renderCal(){
  const cal=$("cal"); cal.textContent="";
  ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].forEach(w=>{ const s=document.createElement("div"); s.className="dow"; s.textContent=w; cal.append(s); });
  const list=dayList(); if(!list.length) return;
  const off=(parseDay(list[0]).getDay()+6)%7; for(let i=0;i<off;i++) cal.append(document.createElement("div"));
  const tk=dk();
  list.forEach(k=>{
    const c=document.createElement("div"); c.className="cell"; const ms=studied(k);
    const isExam=k===S.examDate, full=ms>=GOAL_MS;
    if(isExam) c.classList.add("exam");
    else if(k>tk) c.classList.add("future");
    else if(full){
      c.classList.add("full"); c.insertAdjacentHTML("beforeend", FLAME_SVG);
      const st=streakAt(k); if(st>=2){ const s=document.createElement("span"); s.className="stk"; s.textContent="×"+st; c.append(s); }
      const nx=shiftDay(k,1); if(parseDay(k).getDay()!==0 && nx<=tk && isFull(nx)) c.classList.add("chain");
    }
    else if(ms>0){ c.classList.add("part"); c.style.setProperty("--p", Math.round(ms/GOAL_MS*100)+"%"); }
    else if(k<tk) c.classList.add("miss");
    if(k===tk) c.classList.add("today");
    if(k===selDay) c.classList.add("sel");
    const b=document.createElement("b"); b.textContent=parseDay(k).getDate();
    const h=document.createElement("span"); h.className="h"; h.textContent= isExam?"EXAM":(k>tk?"":(ms?(ms/3600e3).toFixed(1)+"h":(k<tk?"0h":"")));
    const sticker=S.days[k]&&S.days[k].sticker;
    c.title=fmtDate(k)+(isExam?" · exam day":" · "+hm(ms)+(full&&sticker?" · "+sticker:""));
    c.prepend(b); c.insertBefore(h, c.querySelector(".flame")||null);
    if(!isExam) c.addEventListener("click",()=>{ selDay=k; renderCal(); showDay(k); });
    cal.append(c);
  });
  // stats
  let total=0, full=0, best=0;
  list.forEach(k=>{ if(k>tk||k===S.examDate) return; const m=studied(k); total+=m; if(m>=GOAL_MS) full++; best=Math.max(best,m); });
  $("stStreak").textContent=streakNow(); $("stTotal").textContent=Math.round(total/3600e3*10)/10; $("stFull").textContent=full; $("stBest").textContent=(Math.round(best/3600e3*10)/10)+"h";
  renderNext();
}
function showDay(k){
  const box=$("dayDetail"), tk=dk(), ms=studied(k), d=S.days[k]||{};
  box.textContent="";
  const head=document.createElement("b"); head.textContent=parseDay(k).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})+" · "+hm(ms);
  box.append(head, " ");
  if(k>tk){ box.append("Still unwritten. Make it a flame day."); return; }
  if(ms>=GOAL_MS){
    const q=document.createElement("span"); q.className="q"; q.textContent="“"+(d.sticker||"Flame day")+"”";
    box.append(q, " · streak "+streakAt(k)+(d.doneAt?" · 12h hit at "+new Date(d.doneAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}):""));
  } else if(k===tk){ box.append("In progress. "+hm(GOAL_MS-ms)+" to light this flame."); }
  else if(ms>0){ box.append(ms>=10*3600e3?"So close. "+hm(GOAL_MS-ms)+" short of a flame.":"A start. Tomorrow's flame is still up for grabs."); }
  else box.append("Missed. It happens. The next flame matters more.");
  const subs=Object.entries(d.subj||{}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]+" "+hm(x[1]));
  if(subs.length){ const s=document.createElement("div"); s.className="muted"; s.style.fontSize="12px"; s.style.marginTop="4px"; s.textContent=subs.join(" · "); box.append(s); }
  if(k<tk || (k===tk && !S.running)) box.append(dayEditor(k,ms));
  else if(k===tk) { const n=document.createElement("div"); n.className="muted"; n.style.cssText="font-size:12.5px;margin-top:8px"; n.textContent="Pause the timer to fix today's hours."; box.append(n); }
}
/* fix a past day's hours (forgot the timer running, or studied without it) */
function dayEditor(k,ms){
  const f=document.createElement("form"); f.className="row dayedit";
  const lab=document.createElement("span"); lab.className="label"; lab.textContent="Wrong hours? Set this day to";
  const hIn=document.createElement("input"); hIn.type="number"; hIn.min="0"; hIn.max="24"; hIn.value=Math.floor(ms/3600e3); hIn.setAttribute("aria-label","Hours for this day");
  const mIn=document.createElement("input"); mIn.type="number"; mIn.min="0"; mIn.max="59"; mIn.value=Math.floor(ms%3600e3/60e3); mIn.setAttribute("aria-label","Minutes for this day");
  const sv=document.createElement("button"); sv.type="submit"; sv.className="btn small"; sv.textContent="Save";
  const msg=document.createElement("span"); msg.className="muted"; msg.setAttribute("aria-live","polite");
  f.append(lab,hIn,"h",mIn,"m",sv,msg);
  f.addEventListener("submit",e=>{ e.preventDefault();
    const h=Number(hIn.value)||0, m=Number(mIn.value)||0;
    if(h<0||m<0||m>59||h*60+m>24*60){ msg.textContent="Enter between 0h and 24h."; return; }
    const before=studied(k), now=(h*60+m)*60e3; if(now===before){ msg.textContent="No change."; return; }
    setDayMs(k,now); changed(); renderAll(); selDay=k; renderCal(); showDay(k);
    const diff=now-before, t=tone();
    say(diff<0
      ? {sweet:fmtDate(k)+" theek kar diya: "+hm(now)+". Sach waale ghante hi asli ghante hain.",tough:fmtDate(k)+" ab "+hm(now)+". Honest count. Agli baar timer band karna.",toxic:hm(-diff)+" kaat diye "+fmtDate(k)+" se. Timer akela padh raha tha kya?"}[t]
      : {sweet:fmtDate(k)+" mein "+hm(diff)+" jod diye. Bina timer ke bhi padha, wah!",tough:fmtDate(k)+" ab "+hm(now)+". Theek hai, par timer chalana mat bhoolna.",toxic:hm(diff)+" jod diye "+fmtDate(k)+" mein. Sach bol raha hai na? Main dekh raha hoon."}[t], t);
  });
  return f;
}
function setDayMs(k,ms){
  const d=day(k), sum=Object.values(d.subj).reduce((a,b)=>a+b,0);
  if(sum>0){ const r=ms/sum, ks=Object.keys(d.subj); let acc=0;
    ks.forEach(x=>{ d.subj[x]=Math.round(d.subj[x]*r); acc+=d.subj[x]; }); d.subj[ks[0]]+=ms-acc;
    ks.forEach(x=>{ if(d.subj[x]<=0) delete d.subj[x]; }); }
  else if(ms>0) d.subj[S.curSubj]=ms;
  if(d.ms>0 && d.amMs) d.amMs=Math.min(ms,Math.round(d.amMs*ms/d.ms));
  d.ms=ms;
  if(d.blocks) d.blocks=Math.min(d.blocks,Math.floor(ms/blockMs()));
  if(ms<6*3600e3) delete d.halfAt;
  if(ms<GOAL_MS){ delete d.celebrated; delete d.doneAt; } else d.celebrated=1;
}

/* ---------- badges = stickers ----------
   daily  : earn again and again (each one stacks ×N), simple die-cut sticker
   rare   : first milestones, scalloped seal with a ribbon
   epic   : weeks of grind, shield with a foil shine
   legend : the whole run, holographic starburst with sparkles */
const ICONS={
  flame:'<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-4.5 2.7-6 .3 2 1.1 3.2 2.3 3.7C10.4 8.2 10.8 5 12 2z" fill="#fff" stroke="none"/>',
  pencil:'<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="#fff"/>',
  check:'<path d="M4.5 12.5l5 5L19.5 7" stroke-width="3"/>',
  bolt:'<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z" fill="#fff" stroke="none"/>',
  sun:'<circle cx="12" cy="12" r="4.5" fill="#fff" stroke="none"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  mountain:'<path d="M2.5 20L9 9l4 6.5 2.5-4L21.5 20z" fill="#fff" stroke="none"/><path d="M9 9V3.5l3.5 1.7L9 7"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z" fill="#fff" stroke="none"/>',
  back:'<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/>',
  list:'<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.3 1.3L7 5M3.5 12l1.3 1.3L7 11M3.5 18l1.3 1.3L7 17"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.8" fill="#fff"/>',
  wave:'<path d="M2 9c2.5-3 4.5-3 7 0s4.5 3 7 0 3.5-3 6-1"/><path d="M2 15.5c2.5-3 4.5-3 7 0s4.5 3 7 0 3.5-3 6-1"/>',
  star:'<path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="#fff" stroke="none"/>',
  shield:'<path d="M12 2.5l8 3v6c0 5-3.4 8.8-8 10.5-4.6-1.7-8-5.5-8-10.5v-6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  rocket:'<path d="M12 2.5c3.5 2.5 5 6.5 3.5 12h-7C7 9 8.5 5 12 2.5z"/><circle cx="12" cy="9" r="1.8"/><path d="M8.5 14.5L5.5 18l3.5-.5M15.5 14.5l3 3.5-3.5-.5M10.5 17.5l1.5 4 1.5-4"/>',
  arrowUp:'<path d="M3 18l6-6 4 4 8-9"/><path d="M15 7h6v6"/>',
  crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#fff" stroke="none"/>',
  diamond:'<path d="M6.5 3.5h11l4 5.5L12 21 2.5 9z"/><path d="M2.5 9h19M9.5 3.5L8 9l4 12 4-12-1.5-5.5"/>',
  infinity:'<path d="M7 8.5a3.5 3.5 0 1 0 0 7c3.5 0 6.5-7 10-7a3.5 3.5 0 1 1 0 7c-3.5 0-6.5-7-10-7z" stroke-width="2.8"/>',
  heart:'<path d="M12 20.5s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8 4.5 4.5 0 0 1 8 2.8c0 6.2-8 11-8 11z" fill="#fff" stroke="none"/>',
  trophy:'<path d="M7 3.5h10v5a5 5 0 0 1-10 0z" fill="#fff" stroke="none"/><path d="M7 5.5H4a3 3 0 0 0 3 4M17 5.5h3a3 3 0 0 1-3 4M12 13.5V17M8 21h8M9 17.5h6"/>',
  wings:'<path d="M12 21c-1.2-4-1.2-8 0-12 1.2 4 1.2 8 0 12zM11 12C8 8 5 6.5 1.5 7c2 3 5 5 9.5 5zM13 12c3-4 6-5.5 9.5-5-2 3-5 5-9.5 5zM12 9c-1-2-1-4 0-6 1 2 1 4 0 6z" fill="#fff" stroke="none"/>'
};
const D=(id,name,ic,cap,col,how,why,shape)=>({id,term:"daily",name,ic,cap,col,how,why,shape,rep:c=>c.cnt[id]||0});
const M=(term,id,name,ic,cap,col,how,why,p,shape,unit)=>({id,term,name,ic,cap,col,how,why,p,shape,unit});
const BADGES=[
  D("flame","Flame Day","flame","12 HRS",["#FF9F5C","#FF4F7B"],"Study the full 12 hours in one day.","The whole mission is this one day, repeated. Every flame counts.","circle"),
  D("qs50","50 Club","pencil","50 Q",["#8B6CFF","#5B3FD6"],"Solve 50 questions in one day.","Fifty reps a day and the real paper starts to feel familiar.","tag"),
  D("qday","Century Day","target","100 Q",["#FFC145","#FF7A2F"],"Solve 100 questions in one day.","A hundred questions is a whole mock's worth of practice in one day.","circle"),
  D("fc1","Full Clear","check","CLEAR",["#4EE3A2","#1A9E86"],"Finish every daily quest (the dare is optional).","Not one loose end today. That's what toppers' days look like.","tag"),
  D("dare1","Daredevil","bolt","DARE",["#FF5C8A","#B3175A"],"Complete Agni's dare of the day.","You took the harder road on purpose. That habit wins exams.","circle"),
  D("dawn","Sunrise Scholar","sun","BEFORE 7AM",["#FFB45C","#FF6F61"],"Press Start before 7 am.","Morning hours are the quietest and the sharpest. You claimed them.","tag"),
  D("half","Halfway Hero","clock","6H BY 3PM",["#5EC8FF","#5B5BFF"],"Have 6 hours done by 3 pm.","Half the mountain done before lunch fades. The rest feels downhill.","circle"),
  D("x14","Extra Mile","mountain","14 HRS",["#8FE36B","#2E9E5B"],"Study 14 hours or more in one day.","You went past the promise. That buffer saves you on bad days.","tag"),
  D("early","Early Finisher","moon","DONE BY 9PM",["#9A86FF","#3B2C91"],"Hit 12 hours before 9 pm.","Twelve done and still time to sleep properly. Smart and strong.","circle"),
  D("back","Comeback","back","BACK",["#FF7A7A","#FF9F43"],"Hit 12 hours the day after missing it.","Falling isn't the story. Getting back up the next day is.","tag"),
  D("list","Checklist Champ","list","ALL TICKED",["#4FC9FF","#2268E0"],"A 12-hour day with 3 or more targets, all ticked.","The hours actually went somewhere. Targets prove it.","circle"),
  D("sun","Sunday Grinder","calendar","SUNDAY",["#FFD166","#FF5C8A"],"Do a full 12 hours on a Sunday.","While everyone takes the day off, you take the lead.","tag"),
  D("deep","Deep Diver","wave","6 BLOCKS",["#38E1D6","#2563EB"],"Finish 6 focus blocks of 45+ minutes in one day.","Long, quiet focus is where the hard topics finally click.","circle"),
  D("pb","Personal Best","star","NEW BEST",["#FFE066","#F08C00"],"Beat your best score on a mission.","Proof, in numbers, that you're getting better.","tag"),

  M("rare","first","First Flame","flame","FIRST",["#FFD166","#FF5C8A"],"Finish your first 12-hour day.","The first one is the hardest. You did it.",c=>[c.full,1],"scallop","flame day"),
  M("rare","s3","Hat-trick","#3","IN A ROW",["#FF8A5C","#E0457B"],"3 flame days in a row.","Three in a row and it's not luck anymore.",c=>[c.bestStreak,3],"hex","days in a row"),
  M("rare","s7","Week Warrior","shield","7 IN A ROW",["#7C5CFF","#3A2A9E"],"7 flame days in a row.","A full week of 12s. Most people never manage one.",c=>[c.bestStreak,7],"scallop","days in a row"),
  M("rare","f10","Double Digits","#10","FLAME DAYS",["#FF7A59","#C2185B"],"10 flame days in total.","Ten full days banked. Your calendar is turning orange.",c=>[c.full,10],"hex","flame days"),
  M("rare","h100","Century","clock","100 HRS",["#4FC3F7","#3949AB"],"Study 100 hours in total.","A hundred hours. You're a different student from day one.",c=>[c.totalH,100],"scallop","hours"),
  M("rare","q100","Question Hunter","target","100 Q",["#FFB74D","#E65100"],"Solve 100 questions in total.","The first hundred teach you how the paper thinks.",c=>[c.qT,100],"hex","questions"),
  M("rare","q500","Problem Slayer","bolt","500 Q",["#F06292","#8E24AA"],"Solve 500 questions in total.","Five hundred down. The patterns are starting to repeat.",c=>[c.qT,500],"scallop","questions"),
  M("rare","m1","Mission Accomplished","rocket","MISSION",["#26C6DA","#1565C0"],"Finish a mission before its deadline.","You set a deadline and beat it. Do exactly that on exam day.",c=>[c.onTime,1],"hex","missions"),
  M("rare","rise","On the Rise","arrowUp","RISING",["#66BB6A","#00897B"],"Raise a mission score 3 times in a row.","Three climbs in a row is a trend, not luck.",c=>[c.rise?1:0,1],"scallop",""),
  M("rare","fc5","Quest Master","check","5 CLEARS",["#69F0AE","#00796B"],"Get a full clear on 5 days.","Five perfect quest days. This is becoming who you are.",c=>[c.clears,5],"hex","full clears"),
  M("rare","lv5","Blaze","flame","LEVEL 5",["#FFAB40","#F4511E"],"Reach level 5.","From a spark to a blaze. People can see this fire now.",c=>[c.lvl,5],"scallop","level"),

  M("epic","s14","Fortnight Fury","shield","14 IN A ROW",["#7C5CFF","#FF5C8A"],"14 flame days in a row.","Two weeks without a single break in the chain. Unreal.",c=>[c.bestStreak,14],"shield","days in a row"),
  M("epic","f25","Quarter Century","#25","FLAME DAYS",["#FF7043","#AD1457"],"25 flame days in total.","Twenty-five full days. Most of the run, done properly.",c=>[c.full,25],"oct","flame days"),
  M("epic","h250","Iron Mind","diamond","250 HRS",["#90A4FF","#283593"],"Study 250 hours in total.","250 hours of focus. Pressure is how diamonds are made.",c=>[c.totalH,250],"shield","hours"),
  M("epic","s21","Habit Forged","infinity","21 IN A ROW",["#00E5FF","#6200EA"],"21 flame days in a row.","21 days makes a habit. This is simply how you live now.",c=>[c.bestStreak,21],"oct","days in a row"),
  M("epic","q1000","Thousand Strikes","target","1000 Q",["#FFCA28","#D84315"],"Solve 1,000 questions in total.","A thousand questions. Very little on the paper will surprise you.",c=>[c.qT,1000],"shield","questions"),
  M("epic","fc15","Quest Legend","crown","15 CLEARS",["#FFD54F","#00897B"],"Get a full clear on 15 days.","Fifteen perfect days. That deserves a crown.",c=>[c.clears,15],"oct","full clears"),
  M("epic","dare7","Agni's Favourite","heart","7 DARES",["#FF6FA5","#C2185B"],"Complete 7 of Agni's dares.","Seven dares done. Agni officially has a favourite.",c=>[c.dares,7],"shield","dares"),
  M("epic","m3","Serial Finisher","rocket","3 MISSIONS",["#4DD0E1","#5E35B1"],"Finish 3 missions before their deadlines.","Three deadlines beaten. You finish what you start.",c=>[c.onTime,3],"oct","missions"),

  M("legend","s30","Unstoppable","flame","30 IN A ROW",["#FF4F7B","#7C5CFF"],"30 flame days in a row.","Thirty days, every single one at 12. Nothing can stop you now.",c=>[c.bestStreak,30],"burst","days in a row"),
  M("legend","h400","Exam Ready","trophy","400 HRS",["#FFD166","#FF5C8A"],"Study 400 hours in total.","400 hours. You walk in on exam day already ready.",c=>[c.totalH,400],"burst","hours"),
  M("legend","q2500","Question Machine","bolt","2500 Q",["#5EE6A8","#7C5CFF"],"Solve 2,500 questions in total.","2,500 questions. You don't solve them anymore, you recognise them.",c=>[c.qT,2500],"burst","questions"),
  M("legend","lv10","Phoenix","wings","LEVEL 10",["#FF9F43","#E0245E"],"Reach level 10.","You burned through every hard day and rose higher each time.",c=>[c.lvl,10],"burst","level"),
  M("legend","lv15","Mission Ready","crown","LEVEL 15",["#FFE066","#7C5CFF"],"Reach level 15, the top of the fire path.","The top of the fire path. Mission 3 Jan: ready.",c=>[c.lvl,15],"burst","level")
];
const TERMS={
  daily:{name:"Daily",title:"Daily stickers",sub:"Short-term. Earn them again and again, and every repeat upgrades the item (up to level 6)."},
  rare:{name:"Rare",title:"Rare",sub:"Your first big milestones. One of each, ever."},
  epic:{name:"Epic",title:"Epic",sub:"Long-term. Weeks of grind, with a foil finish."},
  legend:{name:"Legendary",title:"Legendary",sub:"The whole run. Holographic, and very hard to get."}
};
function badgeCtx(){
  const tk=dk(), keys=dayList().filter(k=>k<=tk && k!==S.examDate);
  const cnt={}; BADGES.forEach(b=>{ if(b.rep) cnt[b.id]=0; });
  let full=0,total=0,run=0,bestStreak=0,prev=null,qT=0;
  keys.forEach(k=>{
    const ms=studied(k), f=ms>=GOAL_MS, d=S.days[k]||{};
    total+=ms;
    if(f){
      full++; run++; bestStreak=Math.max(bestStreak,run); cnt.flame++;
      if(prev===false) cnt.back++;
      if(parseDay(k).getDay()===0) cnt.sun++;
      if(d.goals && d.goals.length>=3 && d.goals.every(g=>g.done)) cnt.list++;
      if(d.doneAt){ const t=new Date(d.doneAt); if(calKey(t)===k && t.getHours()<21) cnt.early++; }
    } else if(k<tk) run=0;
    if(k<tk || f) prev=f;
    if(ms>=14*H) cnt.x14++;
    const qs=d.qs||0; qT+=qs; if(qs>=50) cnt.qs50++; if(qs>=100) cnt.qday++;
    if(d.clearAt) cnt.fc1++;
    if(d.qDone) cnt.dare1+=Object.keys(d.qDone).filter(x=>x.startsWith("dare:")).length;
    if(d.firstAt){ const h=hrOf(d.firstAt); if(h>=4 && h<7) cnt.dawn++; }
    if(d.halfAt){ const h=hrOf(d.halfAt); if(h>=DAY_CUTOFF_H && h<15) cnt.half++; }
    if((k===tk ? liveBlocks(d) : (d.blocks||0))>=6) cnt.deep++;
  });
  let onTime=0, rise=false;
  (S.missions||[]).forEach(m=>{
    if(m.done>=m.n && m.wonAt && m.wonAt<=m.due) onTime++;
    const v=(m.scores||[]).map(x=>x.v); let best=-Infinity;
    v.forEach((x,i)=>{ if(i>0 && x>best) cnt.pb++; best=Math.max(best,x); });
    for(let i=3;i<v.length;i++) if(v[i]>v[i-1] && v[i-1]>v[i-2] && v[i-2]>v[i-3]) rise=true;
  });
  return {cnt, full, totalH:total/H, bestStreak, run, qT, clears:cnt.fc1, dares:cnt.dare1, onTime, rise, lvl:levelOf(totalXp())};
}
function bCount(b,c){ if(b.rep) return b.rep(c); const p=b.p(c); return p[0]>=p[1]?1:0; }
function earned(b,c){ return bCount(b,c)>0; }
function bProg(b,c){
  const [h,n]=b.p(c);
  if(b.unit==="level") return "Level "+Math.min(h,n)+" of "+n;
  if(!b.unit) return h>=n?"Done":"Not yet";
  return Math.min(Math.floor(h),n).toLocaleString("en-IN")+" / "+n.toLocaleString("en-IN")+" "+b.unit;
}
// returns stickers that are new or stacked since last time (for cheers)
function checkBadges(){
  S.badges=S.badges||{}; S.bseen=S.bseen||{};
  const c=badgeCtx(), fresh=[]; let dirty=false;
  BADGES.forEach(b=>{
    const n=bCount(b,c), seen=S.bseen[b.id]||0;
    if(n>0 && !S.badges[b.id]){ S.badges[b.id]=dk(); dirty=true; }
    if(n>seen) fresh.push(b);
    if(n!==seen){ S.bseen[b.id]=n; dirty=true; }
  });
  if(dirty) changed();
  return fresh;
}
function stickerNames(list){ return list.map(b=>b.name+((S.bseen[b.id]||0)>1?" ×"+S.bseen[b.id]:"")).join(", "); }

/* --- sticker art: every badge is a piece of decor for Agni's house (decor.js) --- */
DECOR.mountDefs();
const itemOf = id => DECOR.items[id] || {name:"Mystery box", thx:"Kya hai yeh? Jo bhi hai, pyaara hai!"};
// repeat stickers upgrade instead of stacking copies: earn it 1, 2, 3, 5, 8, 12 times for levels 1 to 6
const UP_AT=[1,2,3,5,8,12];
const upLv = n => { let L=0; UP_AT.forEach((t,i)=>{ if(n>=t) L=i+1; }); return Math.max(1,L); };
const nextUp = n => UP_AT.find(t=>t>n);
function stickerSvg(b,n){ return DECOR.svg(b.id,"stkart", b.rep ? upLv(n==null?bCount(b,badgeCtx()):n) : 1); }
function medal(b, opts){
  opts=opts||{};
  const el=document.createElement(opts.noClick?"div":"button"); if(!opts.noClick) el.type="button";
  el.className="stk t-"+b.term+(opts.locked?" locked":"")+(opts.isNew?" new":"");
  const cnt=S.bseen&&S.bseen[b.id];
  el.innerHTML=stickerSvg(b,cnt||1);
  const n=document.createElement("div"); n.className="nm"; n.textContent=b.name;
  const it=document.createElement("div"); it.className="itm"; it.textContent=itemOf(b.id).name; el.append(n,it);
  if(b.rep && cnt>1){ const x=document.createElement("span"); x.className="cnt"; x.textContent="Lv "+upLv(cnt); el.append(x); }
  if(!opts.noClick) el.addEventListener("click",()=>openSticker(b.id));
  return el;
}

/* --- sticker book --- */
let sFilter="all";
function renderShelf(newIds){
  const box=$("shelf"); box.textContent=""; S.badges=S.badges||{};
  const c=badgeCtx();
  let kinds=0, total=0;
  BADGES.forEach(b=>{ const n=bCount(b,c); if(n>0){ kinds++; total+=n; } });
  $("shCount").textContent=kinds+"/"+BADGES.length+" kinds · "+total+" stickers";
  const fb=$("sFilter"); fb.textContent="";
  [["all","All"],["daily","Daily"],["rare","Rare"],["epic","Epic"],["legend","Legendary"]].forEach(([k,l])=>{
    const b=document.createElement("button"); b.type="button"; b.className="btn small"; b.textContent=l; b.setAttribute("aria-pressed",String(sFilter===k));
    b.addEventListener("click",()=>{ sFilter=k; renderShelf(); }); fb.append(b);
  });
  Object.keys(TERMS).forEach(term=>{
    if(sFilter!=="all" && sFilter!==term) return;
    const T0=TERMS[term], list=BADGES.filter(b=>b.term===term);
    const got=list.filter(b=>bCount(b,c)>0).length;
    const h=document.createElement("div"); h.className="sgroup";
    const ht=document.createElement("h3"); ht.textContent=T0.title; const hc=document.createElement("span"); hc.className="muted mono"; hc.textContent=" "+got+"/"+list.length; ht.append(hc);
    const hs=document.createElement("p"); hs.className="muted"; hs.textContent=T0.sub;
    h.append(ht,hs); box.append(h);
    const grid=document.createElement("div"); grid.className="sgrid";
    list.forEach(b=>{
      const n=bCount(b,c), on=n>0;
      const card=document.createElement("div"); card.className="sbk t-"+b.term+(on?"":" locked")+(newIds&&newIds.includes(b.id)?" new":"");
      const art=document.createElement("button"); art.type="button"; art.className="sart"; art.innerHTML=stickerSvg(b,n); art.setAttribute("aria-label","Open "+b.name+" sticker");
      art.addEventListener("click",()=>openSticker(b.id));
      if(b.rep && n>0){ const x=document.createElement("span"); x.className="cnt"; x.textContent="Lv "+upLv(n); art.append(x); }
      const nm=document.createElement("div"); nm.className="nm"; nm.textContent=b.name;
      const itm=document.createElement("div"); itm.className="itm"; itm.textContent=itemOf(b.id).name;
      const how=document.createElement("div"); how.className="how"; how.textContent=b.how;
      const ft=document.createElement("div"); ft.className="ft";
      if(on) ft.textContent = b.rep ? "Earned "+n+"×"+(nextUp(n)?" · Lv "+(upLv(n)+1)+" at "+nextUp(n):" · max level") : "Earned on "+fmtDate(S.badges[b.id]);
      else if(b.p){ const [hv,nd]=b.p(c); const tr=document.createElement("div"); tr.className="track"; const i=document.createElement("i"); i.style.width=Math.min(100,hv/nd*100)+"%"; tr.append(i); ft.append(tr, bProg(b,c)); }
      else ft.textContent="Not yet. Today could be the day.";
      card.append(art,nm,itm,how,ft); grid.append(card);
    });
    box.append(grid);
  });
  if(!$("panM").hidden) renderBoard();
}
function openSticker(id){
  const b=BADGES.find(x=>x.id===id); if(!b) return;
  const c=badgeCtx(), n=bCount(b,c), dlg=$("stkDlg"), box=$("sdBody"); box.textContent="";
  const art=document.createElement("div"); art.className="sdart"+(n?"":" locked"); art.innerHTML=stickerSvg(b,n);
  const tm=document.createElement("span"); tm.className="sterm t-"+b.term; tm.textContent=TERMS[b.term].name+(b.rep?" · repeatable":" · one of a kind");
  const nm=document.createElement("h3"); nm.id="sdName"; nm.textContent=b.name;
  const itm=document.createElement("p"); itm.className="sditm"; itm.textContent="Decor: "+itemOf(b.id).name;
  const how=document.createElement("p"); how.className="sdhow"; how.textContent=b.how;
  const why=document.createElement("p"); why.className="sdwhy"; why.textContent="“"+b.why+"”";
  const st=document.createElement("p"); st.className="muted"; st.style.fontSize="13px";
  if(n) st.textContent = b.rep ? "Level "+upLv(n)+" of 6 · earned "+n+" time"+(n>1?"s":"")+", first on "+fmtDate(S.badges[b.id])+". "+(nextUp(n)?"Earn it "+(nextUp(n)-n)+" more time"+(nextUp(n)-n>1?"s":"")+" to upgrade it in Agni's house.":"Fully upgraded!") : "Earned on "+fmtDate(S.badges[b.id])+".";
  else st.textContent = b.p ? "Progress: "+bProg(b,c)+"." : "Not earned yet.";
  box.append(art,tm,nm,itm,how,why,st);
  if(b.p && !n){ const [hv,nd]=b.p(c); const tr=document.createElement("div"); tr.className="track"; const i=document.createElement("i"); i.style.width=Math.min(100,hv/nd*100)+"%"; tr.append(i); box.append(tr); }
  const row=document.createElement("div"); row.className="row"; row.style.justifyContent="center"; row.style.marginTop="14px";
  if(n){ const left=copiesLeft(b.id,c);
    const add=document.createElement("button"); add.type="button"; add.className="btn"; add.disabled=left<=0;
    add.textContent=left>0?"Put in Agni's house":"Already in Agni's house";
    add.addEventListener("click",()=>{ addToBoard(b.id); dlg.close(); showTab("M"); $("stickerSec").scrollIntoView({behavior:"smooth",block:"start"}); });
    row.append(add); }
  const cl=document.createElement("button"); cl.type="button"; cl.className="btn"; cl.textContent="Close"; cl.addEventListener("click",()=>dlg.close()); row.append(cl);
  box.append(row);
  if(dlg.showModal) dlg.showModal(); else dlg.setAttribute("open","");
}
$("stkDlg").addEventListener("click",e=>{ if(e.target.id==="stkDlg") $("stkDlg").close(); });

/* --- tabs --- */
function showTab(t){
  ["B","M","L"].forEach(x=>{ $("tab"+x).setAttribute("aria-selected",String(x===t)); $("pan"+x).hidden=x!==t; });
  if(t==="M") renderBoard(); if(t==="L") renderLevels();
}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
$("allLvls").addEventListener("click",()=>{ showTab("L"); $("stickerSec").scrollIntoView({behavior:"smooth",block:"start"}); });

/* --- Agni's house: earned decor goes into his isometric room, saved in S.board as % positions (bottom-centre anchor) --- */
let selPin=null;
// room floor in % of the house box (svg 800x560): back (50,30.4) left (11.25,58) right (88.75,58) front (50,85.7)
function floorPt(){ const u=.15+Math.random()*.7, v=.15+Math.random()*.7; return {x:(400+(u-v)*310)/8, y:(170+(u+v)*155)/5.6}; }
function copiesLeft(id,c){ const b=BADGES.find(x=>x.id===id); return Math.min(1,bCount(b,c))-(S.board||[]).filter(p=>p.id===id).length; }
// put an item in its own spot (on its furniture if that is in the house)
function slotIt(p){ const q=DECOR.spot(p.id,new Set(S.board.map(x=>x.id))); if(!q) return; Object.assign(p,q); p.auto=1; }
function settle(){ S.board.forEach(p=>{ if(p.auto) slotIt(p); }); }
function autoArrange(){ S.board.forEach(slotIt); }
function houseMigrate(){
  S.board=(S.board||[]).filter(p=>BADGES.some(b=>b.id===p.id));
  if(S.board.some(p=>!p.v3)){ const seen=new Set(); S.board=S.board.filter(p=>!seen.has(p.id)&&seen.add(p.id)); S.board.forEach(p=>{ delete p.r; delete p.v2; p.v3=1; }); autoArrange(); changed(); }
  if(!DECOR.THEMES[S.boardBg]) S.boardBg="lav";
}
function addToBoard(id){
  S.board=S.board||[];
  const c=badgeCtx(); if(copiesLeft(id,c)<=0) return;
  const p={u:Date.now().toString(36)+Math.random().toString(36).slice(2,5), id, v3:1};
  S.board.push(p); slotIt(p); settle(); selPin=p.u; dream=false; changed(); renderBoard(); agniThanks(p);
}
function agniMood(){ const ms=studied(), h=new Date().getHours();
  if(ms>=GOAL_MS) return "party";
  if(h>=23 || h<5 || ms-expected()<-3*3600e3) return "sleepy";
  return "happy"; }
const ag={x:62, y:66, mood:"", busy:0};
function drawAgni(mood){ const el=$("agni"); if(!el) return; ag.mood=mood;
  el.innerHTML='<svg viewBox="-36 -74 72 80" aria-hidden="true">'+DECOR.agni(mood)+'</svg>';
  el.className="agni m-"+mood; }
function placeAgni(){ const el=$("agni"); el.style.left=ag.x+"%"; el.style.top=ag.y+"%"; el.style.zIndex=String(Math.round(ag.y*10)+1); }
function agWalk(x,y){ const el=$("agni"); if(x<ag.x) el.classList.add("flip"); else el.classList.remove("flip"); ag.x=x; ag.y=y; el.classList.add("walk"); placeAgni(); clearTimeout(ag.wt); ag.wt=setTimeout(()=>el.classList.remove("walk"),1600); }
function agBubble(text,ms){ const b=$("agBub"); b.textContent=text; b.hidden=false; const small=$("house").clientWidth<520; b.classList.toggle("top",small); const bx=small?50:Math.max(14,Math.min(86,ag.x)); b.style.left=bx+"%"; b.style.top=Math.max(4,ag.y-24)+"%"; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); clearTimeout(ag.bt); ag.bt=setTimeout(()=>{ b.hidden=true; },ms||5200); }
function squeak(){ const c=ctx(); if(!c) return; [0,.16].forEach((d,i)=>{ const o=c.createOscillator(), g=c.createGain(), t=c.currentTime+d; o.type="triangle";
  o.frequency.setValueAtTime(900+i*200,t); o.frequency.exponentialRampToValueAtTime(1900+i*300,t+.09); o.frequency.exponentialRampToValueAtTime(1300,t+.14);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.12,t+.015); g.gain.exponentialRampToValueAtTime(.001,t+.16); o.connect(g).connect(c.destination); o.start(t); o.stop(t+.18); }); }
const THX_TAIL={sweet:["Thank you, thank you! Ab chal, thoda aur padhte hain?","Mera ghar tere ghanton se banta hai. Love you!","Aisa hi karte reh, poora ghar sajayenge saath mein."],
  tough:["Achha laga. Ab next sticker kamaa.","Ghar tab banta hai jab roz eent lagti hai. Kal bhi.","Shukriya. Ab wapas desk pe."],
  toxic:["Theek hai, maan gaye. Par ek sticker se mahal nahi banta.","Pyaara hai. Ab jaa, aur kama ke la.","Wah. Ab isse dekhte mat reh, padhai kar."]};
function agniThanks(p){
  const it=itemOf(p.id), t=tone(), tail=THX_TAIL[t][Math.floor(Math.random()*3)];
  ag.busy=Date.now();
  agWalk(Math.max(8,Math.min(92,p.x+(p.x>50?-12:12))), Math.max(36,Math.min(84,p.y+2)));
  setTimeout(()=>{ drawAgni("squeal"); $("agni").classList.add("hop"); squeak(); agBubble("Eeeee! "+it.name+"!",1500); },700);
  setTimeout(()=>{ $("agni").classList.remove("hop"); agBubble(it.thx+" "+tail,7000); say(it.thx+" "+tail, t); },2200);
  setTimeout(()=>{ drawAgni(agniMood()); },4200);
}
const AG_TAP={sweet:["Hehe, gudgudi hoti hai! Chal ek aur ghanta, phir naya sticker.","Mera ghar dekh, kitna pyaara ban raha hai. Sab tere ghanton se.","Main yahin hoon. Tu padh, main ghar sambhalta hoon."],
  tough:["Mujhe tap karne se ghante nahi badhenge. Timer chala.","Ghar khaali hai toh desk pe ja. Stickers wahin milte hain.","Ek deep block. Abhi. Phir baat karenge."],
  toxic:["Mujhe chhed ke padhai se bach raha hai? Smart.","Itna tap mere ghar ki diwaar pe kiya hota toh painting ban jaati. Jaa padh.","Mera ghar abhi bhi aadha khaali hai. Kuch samjha?"]};
$("agni").addEventListener("click",e=>{ e.stopPropagation(); squeak(); const el=$("agni"); el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); setTimeout(()=>el.classList.remove("hop"),700);
  const L=AG_TAP[tone()]; agBubble(L[Math.floor(Math.random()*L.length)],4500); });
setInterval(()=>{ if(document.hidden || $("panM").hidden || Date.now()-ag.busy<9000) return; const q=floorPt(); agWalk(q.x,q.y); if(ag.mood!==agniMood()) drawAgni(agniMood()); },15000);
let dream=false;
function renderDream(){
  const bd=$("board"); $("room").innerHTML=DECOR.room(15,S.boardBg,new Date().getHours()); bd.textContent="";
  const all=new Set(BADGES.map(b=>b.id));
  BADGES.forEach(b=>{ const q=DECOR.spot(b.id,all), el=document.createElement("div");
    el.className="pin ghost"+(q.f?" flip":""); el.style.left=q.x+"%"; el.style.top=q.y+"%"; el.style.zIndex=String(q.z); el.style.setProperty("--s",q.s);
    el.innerHTML=DECOR.svg(b.id,"stkart",b.rep?6:1,true); el.title=itemOf(b.id).name; bd.append(el); });
  const tag=document.createElement("div"); tag.className="dreamtag"; tag.textContent="Dream house · every sticker earned, every upgrade maxed"; bd.append(tag);
  drawAgni("party"); ag.x=46; ag.y=64; placeAgni();
}
function renderBoard(){
  houseMigrate();
  const bd=$("board"), c=badgeCtx(), lv=levelOf(totalXp()), th=S.boardBg;
  $("house").className="house hs-"+th+(dream?" dreaming":""); $("boardBg").value=th;
  $("dreamBtn").textContent=dream?"Back to my house":"See the dream house";
  $("dreamBtn").setAttribute("aria-pressed",String(dream));
  // what to earn next, in build order (basics first)
  const want=Object.keys(DECOR.items).map(id=>BADGES.find(b=>b.id===id)).find(b=>b&&bCount(b,c)<1);
  const nx=DECOR.nextUpg(lv);
  $("upgHint").textContent=(want?"Next for the house: "+itemOf(want.id).name+" ("+want.name+": "+want.how.replace(/\.$/,"")+"). ":"Every item earned! ")
    +(nx ? "Room upgrade at level "+nx[0]+": "+nx[1]+"." : "Every room upgrade unlocked.");
  if(dream){ renderDream(); $("tray").parentElement.classList.add("dreamoff"); return; }
  $("room").innerHTML=DECOR.room(lv,th,new Date().getHours());
  bd.textContent="";
  if(!S.board.length){ const e=document.createElement("div"); e.className="bempty"; e.textContent="Agni's house is empty. Tap a sticker below to move it in."; bd.append(e); }
  S.board.forEach(p=>{
    const b=BADGES.find(x=>x.id===p.id);
    const el=document.createElement("button"); el.type="button"; el.className="pin t-"+b.term+(selPin===p.u?" sel":"")+(p.f?" flip":"");
    const pos=()=>{ el.style.left=p.x+"%"; el.style.top=p.y+"%"; el.style.zIndex=String(p.z!=null?p.z:Math.round(p.y*10)); };
    pos(); el.style.setProperty("--s",p.s);
    const n=bCount(b,c); el.innerHTML=DECOR.svg(b.id,"stkart",b.rep?upLv(n):1,true); el.setAttribute("aria-label",itemOf(b.id).name+(b.rep?", level "+upLv(n):"")+". Arrow keys move it.");
    let sx=0, sy=0, moved=false, ox=0, oy=0;
    el.addEventListener("pointerdown",e=>{ el.setPointerCapture(e.pointerId); sx=e.clientX; sy=e.clientY; ox=p.x; oy=p.y; moved=false; el.classList.add("drag"); });
    el.addEventListener("pointermove",e=>{ if(!el.hasPointerCapture(e.pointerId)) return; const r=bd.getBoundingClientRect(), dx=e.clientX-sx, dy=e.clientY-sy;
      if(Math.abs(dx)+Math.abs(dy)>4){ moved=true; p.auto=0; delete p.z; }
      p.x=Math.max(3,Math.min(97,ox+dx/r.width*100)); p.y=Math.max(10,Math.min(98,oy+dy/r.height*100)); pos(); });
    el.addEventListener("pointerup",()=>{ el.classList.remove("drag"); if(moved){ changed(); } else { selPin=p.u; } renderBoardTools(); bd.querySelectorAll(".pin").forEach(x=>x.classList.remove("sel")); if(selPin===p.u) el.classList.add("sel"); });
    el.addEventListener("keydown",e=>{ const m={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key]; if(!m) return; e.preventDefault(); p.auto=0; delete p.z; p.x=Math.max(3,Math.min(97,p.x+m[0])); p.y=Math.max(10,Math.min(98,p.y+m[1])); pos(); changed(); });
    el.addEventListener("focus",()=>{ selPin=p.u; renderBoardTools(); bd.querySelectorAll(".pin").forEach(x=>x.classList.toggle("sel",x===el)); });
    bd.append(el);
  });
  if(!ag.mood || Date.now()-ag.busy>5000) drawAgni(agniMood()); placeAgni();
  // tray
  const tray=$("tray"); tray.textContent="";
  const avail=BADGES.filter(b=>bCount(b,c)>0);
  if(!avail.length){ const e=document.createElement("p"); e.className="muted"; e.style.fontSize="13px"; e.textContent="No decor yet. Finish a quest, solve 50 questions or hit 12 hours to earn your first sticker."; tray.append(e); }
  avail.forEach(b=>{ const left=copiesLeft(b.id,c), nm=itemOf(b.id).name;
    const n=bCount(b,c), t=document.createElement("button"); t.type="button"; t.className="tri t-"+b.term; t.disabled=left<=0; t.innerHTML=stickerSvg(b,n);
    t.title=nm+(b.rep?" (Lv "+upLv(n)+")":"")+(left>0?" · tap to move it in":" · already in the house"); t.setAttribute("aria-label",t.title);
    if(b.rep){ const k=document.createElement("span"); k.className="cnt"; k.textContent="Lv "+upLv(n); t.append(k); }
    t.addEventListener("click",()=>addToBoard(b.id)); tray.append(t); });
  renderBoardTools();
}
function renderBoardTools(){
  const p=(S.board||[]).find(x=>x.u===selPin), on=!!p;
  document.querySelectorAll("#boardTools [data-bt]").forEach(b=>b.disabled=!on);
  $("btName").textContent = on ? itemOf(p.id).name : "Tap an item in the house to edit it";
}
document.querySelectorAll("#boardTools [data-bt]").forEach(btn=>btn.addEventListener("click",()=>{
  const i=(S.board||[]).findIndex(x=>x.u===selPin); if(i<0) return; const p=S.board[i];
  ({ f:()=>{ p.f=p.f?0:1; p.auto=0; }, sm:()=>p.s=Math.max(.5,Math.round((p.s-.15)*100)/100), bg:()=>p.s=Math.min(2.2,Math.round((p.s+.15)*100)/100),
     del:()=>{ S.board.splice(i,1); selPin=null; settle(); } })[btn.dataset.bt]();
  changed(); renderBoard();
}));
$("board").addEventListener("click",e=>{ if(e.target.id==="board"){ selPin=null; renderBoard(); } });
$("dreamBtn").addEventListener("click",()=>{ dream=!dream; selPin=null; renderBoard(); if(!dream){ $("tray").parentElement.classList.remove("dreamoff"); } });
$("autoBtn").addEventListener("click",()=>{ dream=false; $("tray").parentElement.classList.remove("dreamoff"); autoArrange(); selPin=null; changed(); renderBoard();
  agBubble({sweet:"Sab apni jagah pe! Ab ghar sundar lag raha hai.",tough:"Sab set. Ab desk pe ja.",toxic:"Main ne ghar saja diya. Tu bhi apni padhai saja le."}[tone()],3500); });
$("boardBg").addEventListener("change",e=>{ S.boardBg=e.target.value; changed(); renderBoard(); });
$("boardClear").addEventListener("click",()=>{ const b=$("boardClear"); if(b.dataset.arm){ S.board=[]; selPin=null; delete b.dataset.arm; b.textContent="Empty the house"; changed(); renderBoard(); } else { b.dataset.arm="1"; b.textContent="Tap again to empty"; setTimeout(()=>{ delete b.dataset.arm; b.textContent="Empty the house"; },4000); } });

/* --- levels: the whole fire path --- */
const LVLWHY=["Every fire starts with one spark.","It's glowing. Keep feeding it.","The fire has caught. No going back now.","A steady flame. Bad days can't blow it out.","People can see this fire now.","Big enough to warm everyone around you.","Spreading into every subject.","Nothing in the syllabus is safe.","Fierce, hot and unstoppable.","You burned down and rose higher.","Brighter than every doubt.","Moving fast, leaving a trail of done chapters.","An explosion of preparation.","You forge your own stars now.","Mission 3 Jan: ready."];
const LVLPERK={5:"Unlocks the Blaze sticker",10:"Unlocks the Phoenix sticker",15:"Unlocks the Mission Ready sticker"};
function renderLevels(){
  const xp=totalXp(), L=levelOf(xp), box=$("lvlList"); box.textContent="";
  for(let i=1;i<=RANKS.length;i++){
    const row=document.createElement("div"); row.className="lrow"+(i<L?" past":i===L?" now":" next");
    const fl=document.createElement("div"); fl.className="lfl";
    const sz=16+i*2.2, hue=Math.round(45-i*4.5);
    fl.innerHTML='<svg viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-4.5 2.7-6 .3 2 1.1 3.2 2.3 3.7C10.4 8.2 10.8 5 12 2z" fill="hsl('+(hue<0?hue+360:hue)+' 95% 62%)"/></svg>';
    const num=document.createElement("div"); num.className="lnum mono"; num.textContent=i;
    const body=document.createElement("div"); body.className="lbody";
    const top=document.createElement("div"); top.className="ltop";
    const nm=document.createElement("b"); nm.textContent=RANKS[i-1];
    const need=document.createElement("span"); need.className="muted mono"; need.textContent=xpFor(i).toLocaleString("en-IN")+" XP";
    top.append(nm,need);
    const why=document.createElement("div"); why.className="lwhy"; why.textContent=LVLWHY[i-1]+(LVLPERK[i]?" · "+LVLPERK[i]+".":"");
    body.append(top,why);
    if(i===L){ const hi=xpFor(L+1), lo=xpFor(L); const tr=document.createElement("div"); tr.className="track"; const f=document.createElement("i"); f.style.width=Math.min(100,(xp-lo)/(hi-lo)*100)+"%"; tr.append(f);
      const yh=document.createElement("div"); yh.className="lhere"; yh.textContent="You are here · "+xp.toLocaleString("en-IN")+" XP · "+(hi-xp).toLocaleString("en-IN")+" to "+rankOf(L+1); body.append(tr,yh); }
    else if(i<L){ const d=document.createElement("div"); d.className="lhere muted"; d.textContent="Reached"; body.append(d); }
    row.append(fl,num,body); box.append(row);
  }
  const g=$("xpGuide"); g.textContent="";
  const h=document.createElement("div"); h.className="label"; h.style.marginBottom="8px"; h.textContent="How you earn XP"; g.append(h);
  [["Every hour studied","10 XP"],["Every 5 questions solved","1 XP"],["Questions goal / double goal","40 / +20 XP"],["Tracked quest","30 XP"],["Tick-off quest","20 XP"],["Your own daily quest","25 XP"],["Agni's dare","60 XP"],["Full clear","+50 XP"],["12-hour flame day","+100 XP"],["Mission finished","75 XP"],["Mission score logged","5 XP"]].forEach(([a,b])=>{
    const r=document.createElement("div"); r.className="xprow"; const x=document.createElement("span"); x.textContent=a; const y=document.createElement("b"); y.className="mono"; y.textContent=b; r.append(x,y); g.append(r); });
}

function renderNext(){
  const c=badgeCtx(), today=studied(), tk=dk();
  let best=null;
  BADGES.forEach(b=>{ if(!b.p || !b.unit) return; const [h,n]=b.p(c); if(h>=n) return; const p=h/n; if(!best || p>best.p) best={b,p}; });
  const line=$("nbLine"), sub=$("nbSub");
  line.textContent="";
  if(today<GOAL_MS){
    line.append("Light today's flame: ");
    const em=document.createElement("em"); em.textContent=hm(GOAL_MS-today)+" to go"; line.append(em);
    $("nbFill").style.width=Math.min(100,today/GOAL_MS*100)+"%";
  } else {
    line.append("Today's flame is lit. ");
    const em=document.createElement("em"); em.textContent=(S.days[tk]&&S.days[tk].sticker)||"Legend day"; line.append(em);
    $("nbFill").style.width="100%";
  }
  sub.textContent = best ? "Next sticker: "+best.b.name+" ("+bProg(best.b,c)+"). Streak right now: "+streakNow()+"." : "Every milestone sticker earned. Absolute legend.";
}

/* ---------- 12h celebration ---------- */
const STICKERS=["Beast mode","Main character day","Absolute legend","Brain on fire","Topper energy","Iron focus","Sharma ji shook","Certified 12/12","Future you says thanks","No excuses day","Library ghost","Unbothered, focused","Syllabus slayer","Built different"];
const CHEERS={
  sweet:[
    "AAAH, 12 ghante complete! Main khushi se literally jal raha hoon. Aaj jo kiya hai, bahut log sirf sochte reh jaate hain. Streak ab {streak} din ki hai. Paani pi, thoda stretch kar, aur ek minute ke liye khud pe proud feel kar. Seriously, tu kamaal hai.",
    "Dekha? Ho gaya! 12 ghante, poore. Yeh calendar pe ek aur flame hai, aur har flame 3 Jan ko tera confidence banegi. {full} flame days ho gaye ab. Aaj ka title tera hai: \"{sticker}\". Main bahut proud hoon."
  ],
  tough:[
    "12. Poore. Yahi hota hai jab vaada nibhaya jaata hai. Streak {streak}. Ab yeh standard hai, exception nahi. Kal bhi yahi, aur ek ghanta pehle khatam karne ki koshish. Respect.",
    "Done. {full} flame days. Yeh number dekh aur yaad rakh, yeh tune kamaya hai, kisi ne diya nahi. Ab aaram kar, kal phir maidan mein."
  ],
  toxic:[
    "Ruko ruko. 12 ghante? Sach mein? Sharma ji ka beta abhi apne room mein ro raha hai. Rishtedaaron ke sawaal thande pad gaye. Streak {streak} din. Aaj roast cancel, sirf respect. Kal se phir roast, tayyar rehna.",
    "Main roast likh ke baitha tha aur tune 12 ghante kar diye. Ab main kya karun? Theek hai: \"{sticker}\". Bas yahi. {full} flames. Aaj ki jeet teri. Kal dekhte hain."
  ]
};
let confettiRun=0;
function confetti(){
  if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv=$("confetti"), g=cv.getContext("2d"), W=cv.width=innerWidth, H=cv.height=innerHeight;
  const cols=["#7C5CFF","#FF5C8A","#FFD166","#EDEBFF","#5EE6A8"], parts=[];
  for(let i=0;i<180;i++) parts.push({x:W/2+(Math.random()-.5)*W*.3, y:H*.35, vx:(Math.random()-.5)*14, vy:-Math.random()*14-4, s:Math.random()*7+4, r:Math.random()*6, vr:(Math.random()-.5)*.3, c:cols[i%cols.length]});
  const id=++confettiRun, t0=performance.now();
  (function frame(t){
    if(id!==confettiRun) return;
    g.clearRect(0,0,W,H);
    parts.forEach(p=>{ p.vy+=.35; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; g.save(); g.translate(p.x,p.y); g.rotate(p.r); g.fillStyle=p.c; g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); g.restore(); });
    if(t-t0<3500) requestAnimationFrame(frame); else g.clearRect(0,0,W,H);
  })(t0);
}
function fanfare(){ const c=ctx(); if(!c) return; [523,659,784,1047,784,1047].forEach((f,i)=>{ const o=c.createOscillator(), gn=c.createGain(); o.type=i>3?"triangle":"sine"; o.frequency.value=f; const t=c.currentTime+i*.13; gn.gain.setValueAtTime(0,t); gn.gain.linearRampToValueAtTime(.16,t+.02); gn.gain.exponentialRampToValueAtTime(.001,t+(i>3?1.2:.4)); o.connect(gn).connect(c.destination); o.start(t); o.stop(t+1.3); }); }
function celebrate(){
  const d=day(dk());
  d.celebrated=true; d.doneAt=d.doneAt||Date.now(); d.sticker=d.sticker||STICKERS[Math.floor(Math.random()*STICKERS.length)];
  changed();
  const fresh=checkBadges(), st=streakNow(), full=badgeCtx().full, t=tone();
  const vars={streak:st, full:full, sticker:d.sticker};
  const line=CHEERS[t][Math.floor(Math.random()*CHEERS[t].length)].replace(/\{(\w+)\}/g,(_,k)=>vars[k]);
  $("celSticker").textContent=d.sticker;
  $("celLine").textContent=line;
  $("celStats").textContent=hm(studied())+" today · streak "+st+" · "+full+" flame day"+(full===1?"":"s");
  const cb=$("celBadges"); cb.textContent="";
  if(fresh.length){ const lab=document.createElement("div"); lab.className="label"; lab.style.width="100%"; lab.textContent=fresh.length>1?"New stickers":"New sticker"; cb.append(lab); fresh.forEach(b=>cb.append(medal(b,{isNew:true,noClick:true}))); }
  $("celebrate").hidden=false; $("celKeep").focus();
  fanfare(); confetti();
  say(line.length<230?line:EVENTS.done[t], "sweet");
  renderCal(); renderShelf(fresh.map(b=>b.id));
}
function closeCelebrate(){ $("celebrate").hidden=true; confettiRun++; }
$("celKeep").addEventListener("click", closeCelebrate);
$("celEnd").addEventListener("click", ()=>{ closeCelebrate(); endDay(); });
$("celebrate").addEventListener("click", e=>{ if(e.target.id==="celebrate") closeCelebrate(); });
document.addEventListener("keydown", e=>{ if(e.key==="Escape" && !$("celebrate").hidden) closeCelebrate(); });
// badges earned later in the day (14h, 100 total hours...) get a smaller cheer
function badgeSweep(){
  const fresh=checkBadges(); if(!fresh.length) return;
  renderShelf(fresh.map(b=>b.id)); renderNext(); chime();
  say("Naya sticker: "+stickerNames(fresh)+"! Sticker book mein dekh, mood board pe chipka de.", "sweet");
}

/* ---------- main render ---------- */
let lastDay=dk(), doneSaid=false, calTick=0;
function render(){
  const ms=studied(), p=Math.min(1,ms/GOAL_MS);
  $("studied").textContent=hms(ms);
  $("pct").textContent=Math.floor(p*100)+"% of 12h";
  $("ringArc").setAttribute("stroke-dashoffset", String(552.92*(1-p)));
  $("ringArc").setAttribute("stroke", ms>=GOAL_MS?"var(--hype)":"var(--focus)");
  const sb=$("startBtn"); sb.textContent=S.running?"Pause":(ms>0?"Resume":"Start"); sb.classList.toggle("running",!!S.running);
  const diff=ms-expected(), pace=$("pace");
  pace.className="chip "+(diff>=-30*60e3?"good":diff>=-2*3600e3?"warn":"bad");
  pace.textContent = ms>=GOAL_MS ? "12h done today" : diff>=0 ? "Ahead of pace by "+hm(diff) : diff>=-30*60e3 ? "On pace" : hm(-diff)+" behind pace";
  // pomodoro box
  const box=$("pomoBox"), n=Date.now();
  if(!S.pomo.on){ box.classList.remove("break"); $("pomoLabel").textContent="Pomodoro off"; $("pomoTime").textContent="—"; $("pomoHint").textContent="Turn it on to get automatic breaks"; }
  else if(S.breakUntil>n){ box.classList.add("break"); $("pomoLabel").textContent="Break"; $("pomoTime").textContent=ms2(S.breakUntil-n); $("pomoHint").textContent="Screen se door. Paani, stretch, aankhein band."; }
  else { box.classList.remove("break"); $("pomoLabel").textContent="Focus block"; const left=S.pomo.focus*60e3-(S.running?n-S.running.blockStart:0); $("pomoTime").textContent=ms2(left); $("pomoHint").textContent=S.running?"Break comes automatically after this block":"Block starts when you press Start"; }
  document.title=(S.running?hms(ms)+" · ":"")+"Mission 3 Jan";
  renderDay();
}

/* ---------- end of the study day ---------- */
let endArm=0;
function renderDay(){
  $("dayName").textContent=parseDay(dk()).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});
  const fresh = wakeKey()>dk() && !S.running;
  const hint=$("dayHint");
  hint.textContent = fresh ? "New morning? Press Start new day to begin "+fmtDate(wakeKey())+"." : "Keeps counting past midnight until you end it.";
  hint.style.color = fresh ? "var(--hype)" : "";
  const armed = Date.now()-endArm < 4000;
  $("endDayBtn").textContent = armed ? "Tap again to confirm" : (fresh ? "Start new day" : "End day");
}
$("endDayBtn").addEventListener("click",()=>{
  if(Date.now()-endArm >= 4000){ endArm=Date.now(); renderDay(); return; }
  endArm=0; endDay();
});
function endDay(){
  if(S.running) pause(true);
  const morning = wakeKey()>dk();  // pressed the next morning, not at bedtime
  const ms=studied(), next=shiftDay(dk(),1), w=wakeKey();
  S.studyDay = w>next ? w : next; S.breakUntil=0; changed();
  lastDay=dk(); doneSaid=false;
  renderAll();
  const t=tone(), h=hm(ms), gap=hm(GOAL_MS-ms);
  const lines = ms>=GOAL_MS ? {
    sweet:"Din khatam: "+h+". Poore 12! Aaj ka vaada nibha diya. Ab aaraam se so ja, kal phir milte hain.",
    tough:h+". Vaada poora. Ab 7 ghante ki neend, aur kal phir yahi.",
    toxic:h+"?! Aaj toh Sharma ji ka beta bhi impressed hai. Ja so ja, legend."
  } : {
    sweet:"Din khatam: "+h+". Jo hua, achha hua. Kal thoda aur karenge, theek hai? Good night.",
    tough:"Aaj "+h+". "+gap+" kam reh gaye. Kal yeh gap bharna hai. Ab so ja.",
    toxic:h+" aur good night? Kal ka target: aaj ke bache "+gap+" bhi. Sweet dreams."
  };
  if(morning) say({
    sweet:"Good morning! Kal "+h+" hua tha. Naya din, naya mauka. Pehle paani, phir sabse hard topic.",
    tough:"Naya din. Kal "+h+". Aaj usse zyada. Start daba.",
    toxic:"Utho, utho. Kal "+h+" hua tha. Aaj Sharma ji ka beta pehle hi 2 ghante kar chuka hai."
  }[t], t);
  else say(lines[t], t);
}

function tick(){
  const n=Date.now();
  rollover();
  if(dk()!==lastDay){ lastDay=dk(); doneSaid=false; renderAll(); }
  if(S.running && S.pomo.on && n-S.running.blockStart>=S.pomo.focus*60e3){
    pause(true); S.breakUntil=Date.now()+S.pomo.brk*60e3; changed(); chime(); event("brk");
  }
  if(!S.running && S.breakUntil && n>=S.breakUntil){ S.breakUntil=0; changed(); chime(); event("back"); }
  if(studied()>=GOAL_MS && !(S.days[dk()]&&S.days[dk()].celebrated)) celebrate();
  if(calTick%60===59) badgeSweep();
  if(studied()>=6*H){ const d=day(dk()); if(!d.halfAt){ d.halfAt=n; changed(); } }
  if(calTick%20===10){ questSweep(); renderQuests(); }
  if(n-lastSay>4*60e3) say(pick(tone()));
  render();
  if(++calTick%20===0){ renderBars(); renderTop(); }
  if(calTick%240===0) renderCal();
}

/* ---------- chat ---------- */
let chat=[]; try{ chat=JSON.parse(localStorage.getItem(LSCHAT)||"[]"); if(!Array.isArray(chat)) chat=[]; }catch(e){ chat=[]; }
let busy=false;
function saveChat(){ try{ localStorage.setItem(LSCHAT, JSON.stringify(chat.slice(-40))); }catch(e){} }
function addMsg(role,text){ const d=document.createElement("div"); d.className="msg "+role; d.textContent=text; $("msgs").append(d); $("msgs").scrollTop=$("msgs").scrollHeight; return d; }
function renderChat(){ $("msgs").textContent=""; if(!chat.length) addMsg("bot","Bol, kya scene hai? Padhai ka mood nahi, ya phone bula raha hai? Main yahin hoon."); chat.forEach(m=>addMsg(m.role==="user"?"me":"bot", m.content)); }
const TONE_DESC = {
  sweet:"SWEET: warm, gentle, encouraging, like a caring elder sibling. Hype them up softly.",
  tough:"TOUGH LOVE: blunt, no-nonsense, a strict coach who cares. Example of the vibe: 'Apni life se nikalna hai ya aise hi lifetime below avg logo ke beech khud ko best samajhna hai?'",
  toxic:"TOXIC MOTIVATION: savage, sarcastic, roast them about procrastination, scrolling, breaks, Sharma ji ka beta, rishtedaar asking about results. Funny-brutal, desi-meme energy."
};
function context(){
  const k=dk(), d=day(k), o=subjToday();
  const subj=Object.keys(o).filter(x=>o[x]>0).map(x=>x+" "+hm(o[x])).join(", ")||"nothing yet";
  return "Live stats right now: studied today "+hm(studied())+" of 12h ("+$("pace").textContent+"). Timer is "+(S.running?"running on "+S.running.subj:"paused")+". Days left to the exam: "+$("daysLeft").textContent+". Exam date: "+fmtDate(S.examDate)+". Today's subjects: "+subj+". Targets done: "+d.goals.filter(g=>g.done).length+"/"+d.goals.length+(d.goals.length?" ("+d.goals.map(g=>(g.done?"[x] ":"[ ] ")+g.t).join("; ")+")":"")+". Full-12h-day streak: "+$("stStreak").textContent+". Local time: "+new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+"."+questContext()+missionContext();
}
function questContext(){
  const q=questSummary(), earnedB=BADGES.filter(b=>S.bseen&&S.bseen[b.id]>0).map(b=>b.name+(b.rep&&S.bseen[b.id]>1?" x"+S.bseen[b.id]:"")+" ("+b.term+")");
  return "\nGame layer: level "+q.lvl+" ("+q.rank+"), "+q.xp+" XP, "+q.toNext+" XP to "+q.next+", +"+q.today+" XP today. Questions solved today: "+q.qs+"/"+q.qGoal+". Today's quests"+(q.clear?" (FULL CLEAR done)":"")+": "+q.list.map(x=>(x.done?"[x] ":x.missed?"[missed] ":"[ ] ")+x.t+(x.need>1&&!x.missed?" ("+Math.floor(x.have*10)/10+"/"+Math.floor(x.need*10)/10+")":"")).join("; ")+". Stickers (badges) earned: "+(earnedB.join(", ")||"none yet")+" ("+earnedB.length+"/"+BADGES.length+"). If they ask what to do next, point at the closest unfinished quest.";
}
function missionContext(){
  const ms=missionSummary(); if(!ms.length) return " Missions: none yet.";
  return "\nMissions with deadlines (they log a score after each attempt; scores are in order, oldest first):\n"+ms.map(m=>"- \""+m.t+"\": "+m.done+"/"+m.n+" done, due "+m.due+" ("+(m.won?"COMPLETED":m.over?"OVERDUE":m.left+" day(s) left incl. today, need "+m.need+"/day, "+(m.onPace?"on pace":"behind pace, expected "+m.expect+" by tonight"))+"). Scores"+(m.max?" (out of "+m.max+")":"")+": "+(m.scores.length?m.scores.join(", "):"none yet")+". Trend: "+m.trendText).join("\n");
}
function prompt(){
  const t=tone();
  return "You are Agni, a little flame mascot who is the motivation coach on a student's study-timer page. The student committed to studying 12 hours every day from 1 Dec until a big exam. "+
  "Current tone: "+TONE_DESC[t]+" Stay in this tone. "+
  "Talk in Hinglish (Hindi in Latin script mixed with English) like Indian students talk, unless they write only in English. Sound like a real friend texting, not a bot: react to what they actually said first, then answer, then nudge them back to studying. Usually 3 to 6 sentences; go longer (a short plan, steps, or an explanation) when they ask for a plan, a study method, a concept, or when they're struggling. Vary your openings, never repeat a line you already used in this chat, and ask a short follow-up question when it helps the conversation. "+
  "You don't know their gender: use gender-neutral Hindi (imperatives like 'padh', 'baith', or 'tujhse hoga'), never 'karta/karti' style verbs about them. "+
  "Use the live stats when they help. When they ask about their missions, scores or progress, actually analyse the numbers: compare recent attempts with early ones, name the best and the lowest, say if it's growing, flat or dipping and whether consistency is good, check whether the deadline pace will be met, then give 1 or 2 concrete fixes (for passages: timed practice, error log, reading speed vs accuracy). Quote the real scores. You may help briefly with study planning or a quick concept, then push them back to studying. "+
  "Even in toxic mode: roast the procrastination, never their looks, intelligence, family, body or worth. No slurs, no swearing. "+
  "If they say anything that sounds like real distress, hopelessness, panic or self-harm, drop the act completely: be warm and kind, tell them their life matters more than any exam, and suggest talking to someone they trust or calling Tele-MANAS on 14416 (free, 24x7 in India).\n\n"+context();
}
/* --- AI: Gemini free tier if a key is saved, otherwise the offline brain --- */
const LSKEY="mission6jan.geminiKey", LSMODEL="mission6jan.geminiModel";
let apiKey="", model="";  // empty model = ask Google which models this key can use and pick one
try{ apiKey=localStorage.getItem(LSKEY)||""; model=localStorage.getItem(LSMODEL)||""; if(model==="gemini-2.5-flash") model=""; }catch(e){}
function renderBrain(){ const c=$("brainChip"); c.textContent=apiKey?"Gemini":"Offline brain"; c.className="chip "+(apiKey?"good":""); $("modelIn").value=model; $("keyIn").value=""; $("keyIn").placeholder=apiKey?"Key saved (paste a new one to replace)":"Paste Gemini API key"; }
$("keyForm").addEventListener("submit",e=>{ e.preventDefault(); const k=$("keyIn").value.trim(); const m=$("modelIn").value.trim(); if(k) apiKey=k; model=m; try{ localStorage.setItem(LSKEY,apiKey); localStorage.setItem(LSMODEL,model); }catch(err){} $("keyMsg").textContent=apiKey?"Saved. Agni now replies with Gemini.":"Model saved. Add a key to switch from the offline brain."; renderBrain(); });
$("keyClear").addEventListener("click",()=>{ apiKey=""; try{ localStorage.removeItem(LSKEY); }catch(e){} $("keyMsg").textContent="Key removed. Back to the offline brain."; renderBrain(); });
function brainStats(){
  const d=day(dk()), left=Math.max(0,GOAL_MS-studied());
  return {studiedMs:studied(), paceOk:studied()-expected()>=-30*60e3, h:hm(studied()), left:hm(left), leftMs:left, pace:$("pace").textContent, days:$("daysLeft").textContent, g:d.goals.filter(x=>x.done).length, gt:d.goals.length, subj:S.curSubj, subjects:S.subjects.slice(), focus:S.pomo.focus, brk:S.pomo.brk, missions:missionSummary(), quest:questSummary()};
}
const GAPI="https://generativelanguage.googleapis.com/v1beta/";
async function gfetch(url, opts){
  const r=await fetch(url, Object.assign({}, opts, {headers:Object.assign({"x-goog-api-key":apiKey}, opts&&opts.headers)}));
  const j=await r.json().catch(()=>({}));
  if(!r.ok){ const err=new Error((j.error&&j.error.message)||("HTTP "+r.status)); err.status=r.status; throw err; }
  return j;
}
async function pickModel(){
  const j=await gfetch(GAPI+"models?pageSize=200");
  const names=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes("generateContent")).map(m=>m.name.replace(/^models\//,""))
    .filter(n=>/^gemini/.test(n) && !/(image|tts|audio|live|embed|vision|robotics|computer|native|thinking)/.test(n));
  const score=n=>{ let s=0; const v=n.match(/gemini-(\d+(?:\.\d+)?)/); if(v) s+=parseFloat(v[1])*100; if(/flash/.test(n)) s+=1000; if(/lite/.test(n)) s-=300; if(/pro/.test(n)) s-=500; if(/latest/.test(n)) s+=50; if(/(preview|exp)/.test(n)) s-=60; return s; };
  names.sort((a,b)=>score(b)-score(a));
  if(!names.length){ const err=new Error("No chat models available for this key"); err.status=404; throw err; }
  return names[0];
}
async function autoModel(){
  model=await pickModel();
  try{ localStorage.setItem(LSMODEL, model); }catch(e){}
  $("modelIn").value=model; $("keyMsg").textContent="Using "+model+" (picked automatically).";
}
async function gemini(hist){
  if(!model) await autoModel();
  try{ return await callModel(hist); }
  catch(e){ if(e.status!==404) throw e; await autoModel(); return await callModel(hist); }
}
async function callModel(hist){
  const contents=hist.map(m=>({role:m.role==="user"?"user":"model", parts:[{text:m.content}]}));
  const j=await gfetch(GAPI+"models/"+encodeURIComponent(model)+":generateContent",{
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({systemInstruction:{parts:[{text:prompt()}]}, contents, generationConfig:{temperature:1, maxOutputTokens:2048}})
  });
  const parts=(j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[];
  const text=parts.map(p=>p.text||"").join("").trim();
  if(!text) throw new Error("Empty reply");
  return text;
}
async function send(text){
  text=text.trim(); if(!text||busy) return;
  chat.push({role:"user",content:text}); addMsg("me",text); saveChat();
  const bubble=addMsg("bot","…");
  const offline=()=>window.AgniBrain.reply(text, tone(), brainStats());
  if(!apiKey){
    const reply=offline(); bubble.textContent=reply; chat.push({role:"assistant",content:reply}); saveChat(); say(reply.length<220?reply:pick(tone())); return;
  }
  busy=true; $("sendBtn").textContent="…";
  const hist=chat.slice(-20); while(hist.length && hist[0].role!=="user") hist.shift();
  try{
    const reply=await gemini(hist);
    bubble.textContent=reply; chat.push({role:"assistant",content:reply}); saveChat();
    say(reply.length<220?reply:pick(tone()));
  }catch(e){
    const reply=offline(); bubble.textContent=reply; chat.push({role:"assistant",content:reply}); saveChat();
    const why = e.status===429 ? "Gemini's free limit is used up for now, so the offline brain answered." : (e.status===400||e.status===401||e.status===403) ? "Gemini rejected the key or model name. Check them in \"Connect a free AI\". The offline brain answered." : e.status===404 ? "Couldn't find a Gemini chat model for this key. Clear the Model box so it picks one automatically." : "Couldn't reach Gemini (are you offline?), so the offline brain answered.";
    addMsg("note", why);
  }finally{ busy=false; $("sendBtn").textContent="Send"; }
}

/* --- backup: progress lives in this browser, so let people export/import it --- */
$("exportBtn").addEventListener("click",()=>{
  const out=Object.assign({},S); const jv=localStorage.getItem("mission6jan.journal"); if(jv) out.journalVault=JSON.parse(jv);   // diary stays encrypted in the backup
  const blob=new Blob([JSON.stringify(out,null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="mission-6-jan-backup-"+dk()+".json"; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$("importIn").addEventListener("change",e=>{
  const f=e.target.files&&e.target.files[0]; if(!f) return;
  f.text().then(t=>{ const data=JSON.parse(t); if(!data||typeof data!=="object"||!data.days) throw new Error("bad"); if(data.journalVault){ localStorage.setItem("mission6jan.journal",JSON.stringify(data.journalVault)); delete data.journalVault; jClose(); renderJCover(); } S=Object.assign(defaults(), data); changed(); rollover(Date.now()); renderAll(); setSync("Backup restored"); })
   .catch(()=>setSync("That file isn't a Mission 3 Jan backup"));
  e.target.value="";
});
$("chatForm").addEventListener("submit",e=>{ e.preventDefault(); const v=$("chatIn").value; $("chatIn").value=""; send(v); });
document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>send(b.dataset.q)));
$("clearChat").addEventListener("click",()=>{ chat=[]; saveChat(); renderChat(); });

/* ---------- Agni's diary: password-locked, encrypted in this browser ----------
   AES-GCM with a key made from your password (PBKDF2, 250k rounds). The password is never stored,
   so a forgotten password means the entries can't be opened. Nothing here is ever sent anywhere. */
const JKEY="mission6jan.journal";
const MOODS=[
  {k:"proud",n:"Proud",v:5},{k:"motivated",n:"Motivated",v:4.5},{k:"happy",n:"Happy",v:4},{k:"calm",n:"Calm",v:3.5},
  {k:"tired",n:"Tired",v:2.5},{k:"stressed",n:"Stressed",v:2},{k:"sad",n:"Sad",v:1.5},{k:"angry",n:"Angry",v:1}];
const moodOf=k=>MOODS.find(m=>m.k===k);
const LEX={
  proud:"proud|did it|done|completed|complete|finished|achieved|nailed|improved|improve|badhe|badha|badhi|increased|best|record|jeet|jeeta|jeeti|won|crushed|topped|cleared|full clear|12 ?h",
  motivated:"motivated|motivation|determined|focus|focused|josh|energy|energetic|ready|lets go|let's go|karke rah|karungi|karunga|goal|grind|hustle|confident|pumped|fired up|kar sakti|kar sakta",
  happy:"happy|khush|khushi|maza|mazaa|mast|great|good|accha|achha|acha|badhiya|badiya|fun|smile|yay|love|loved|enjoy|enjoyed|awesome|amazing|lovely|hehe|haha",
  calm:"calm|peace|peaceful|relaxed|relax|chill|theek|thik|okay|fine|sukoon|shanti|steady|normal|chain",
  tired:"tired|thak|thaki|thaka|thakan|sleepy|neend|nind|exhausted|drained|burnout|burnt out|sust|aalas|lazy|headache|sar dard|so gayi|so gaya",
  stressed:"stress|stressed|tension|anxious|anxiety|nervous|pressure|worried|worry|dar|darr|panic|overwhelm|overwhelmed|backlog|behind|ghabra|scared|fear|exam ka dar|pata nahi",
  sad:"sad|udaas|udas|dukhi|cry|cried|crying|rona|roya|royi|lonely|akela|akeli|hopeless|upset|hurt|bura|low|down|miss|failed|fail|bekaar|bekar|disappointed",
  angry:"angry|gussa|irritated|irritate|irritating|annoyed|frustrated|frustration|hate|chid|chidh|furious|pagal|mad at"
};
const LEXR=Object.fromEntries(Object.entries(LEX).map(([k,v])=>[k,new RegExp("(^|[^a-z])("+v+")(?=[^a-z]|$)","g")]));
const NEG=/(not|nahi|nahin|nhi|na|no|never|dont|don't|didnt|didn't|isnt|wasnt|bilkul nahi)\s+(\S+\s+)?$/;
function guessMood(text,k){
  const t=" "+String(text||"").toLowerCase().replace(/[’']/g,"'")+" ", sc={}; MOODS.forEach(m=>sc[m.k]=0);
  const good=new Set(["proud","motivated","happy","calm"]);
  for(const [mk,re] of Object.entries(LEXR)){ re.lastIndex=0; let m;
    while((m=re.exec(t))){ const before=t.slice(Math.max(0,m.index-22),m.index+m[1].length);
      if(NEG.test(before)){ if(good.has(mk)) sc.sad+=.6, sc.stressed+=.4; else sc.calm+=.5; } else sc[mk]+=1; } }
  if(/!{2,}/.test(t)) sc.happy+=.3;
  const h=studied(k)/3600e3, words=t.trim().split(/\s+/).filter(Boolean).length;
  if(h>=12){ sc.proud+=1.2; sc.motivated+=.4; } else if(h>=9) sc.motivated+=.7; else if(h<3 && k<dk()) sc.stressed+=.3;
  let ranked=MOODS.map(m=>[m.k,sc[m.k]]).sort((a,b)=>b[1]-a[1]);
  if(ranked[0][1]<.5) return words<3 ? null : {k:h>=9?"motivated":"calm", also:null, sure:false};
  return {k:ranked[0][0], also: ranked[1][1]>=ranked[0][1]*.45 && ranked[1][1]>=.8 ? ranked[1][0] : null, sure:ranked[0][1]>=1.5};
}

let jKey=null, jData=null, jDay=null, jSaveT=0, jIdle=0, jBusy=false;
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const jVault=()=>{ try{ return JSON.parse(localStorage.getItem(JKEY)||"null"); }catch(e){ return null; } };
async function deriveKey(pw,salt,iter){
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]); }
async function seal(key,obj){ const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(obj))); return {iv:b64(iv),ct:b64(ct)}; }
async function unseal(key,box){ const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(box.iv)},key,unb64(box.ct)); return JSON.parse(new TextDecoder().decode(pt)); }
async function jWrite(){ if(!jKey||!jData) return; const v=jVault(); v.data=await seal(jKey,jData); localStorage.setItem(JKEY,JSON.stringify(v)); }
async function jCreate(pw){ const salt=crypto.getRandomValues(new Uint8Array(16)), iter=250000, key=await deriveKey(pw,salt,iter);
  jData={entries:{}}; const v={v:1,salt:b64(salt),iter,data:await seal(key,jData)}; localStorage.setItem(JKEY,JSON.stringify(v)); jKey=key; }
async function jOpen(pw){ const v=jVault(); const key=await deriveKey(pw,unb64(v.salt),v.iter); jData=await unseal(key,v.data); jKey=key; }

function jMsg(t){ const m=$("jMsg"); if(m) m.textContent=t||""; }
function jClose(){ if(!jKey && !$("jBook").classList.contains("open")) return; clearTimeout(jSaveT); const pending=jKey&&jDirty; const done=()=>{ jKey=null; jData=null; jDirty=false; $("jBook").classList.remove("open"); setTimeout(()=>{ if(!jKey){ $("jPages").textContent=""; } },900); renderJCover(); };
  if(pending) jSaveNow().finally(done); else done(); }
let jDirty=false;
function jTouch(){ clearTimeout(jIdle); jIdle=setTimeout(jClose,5*60e3); }
function renderJCover(){
  const c=$("jCoverForm"), v=jVault(); c.textContent="";
  const pw=document.createElement("input"); pw.type="password"; pw.id="jPw"; pw.autocomplete=v?"current-password":"new-password"; pw.placeholder=v?"Password":"Pick a password"; pw.setAttribute("aria-label",pw.placeholder);
  const go=document.createElement("button"); go.type="submit"; go.className="btn"; go.textContent=v?"Open":"Create diary";
  const msg=document.createElement("p"); msg.id="jMsg"; msg.className="jmsg"; msg.setAttribute("aria-live","polite");
  if(v){ c.append(pw,go,msg); }
  else { const pw2=document.createElement("input"); pw2.type="password"; pw2.id="jPw2"; pw2.autocomplete="new-password"; pw2.placeholder="Type it again"; pw2.setAttribute("aria-label","Type the password again");
    const warn=document.createElement("p"); warn.className="jwarn"; warn.textContent="Your entries are encrypted with this password. If you forget it, they can't be recovered.";
    c.append(pw,pw2,go,warn,msg); }
}
$("jCoverForm").addEventListener("submit",async e=>{ e.preventDefault(); if(jBusy) return;
  if(!(window.crypto&&crypto.subtle)){ jMsg("This browser can't encrypt here. Open the site over https."); return; }
  const pw=$("jPw").value, v=jVault();
  if(!pw){ jMsg("Enter your password."); return; }
  jBusy=true; jMsg(v?"Opening…":"Setting up…");
  try{
    if(!v){ if(pw.length<4){ jMsg("Use at least 4 characters."); return; } if(pw!==$("jPw2").value){ jMsg("The two passwords don't match."); return; } await jCreate(pw); }
    else await jOpen(pw);
    $("jPw").value=""; jMsg(""); jDay=dk(); renderJPages(); $("jBook").classList.add("open"); jTouch();
    setTimeout(()=>{ const ta=$("jText"); if(ta) ta.focus(); },700);
  }catch(err){ jKey=null; jData=null; jMsg("Wrong password."); const cv=$("jCover"); cv.classList.remove("shake"); void cv.offsetWidth; cv.classList.add("shake"); }
  finally{ jBusy=false; }
});
async function jSaveNow(){ clearTimeout(jSaveT); if(!jDirty) return; jDirty=false; await jWrite(); const s=$("jSaved"); if(s) s.textContent="Saved and locked away"; }
function jEntry(k){ return jData.entries[k]||(jData.entries[k]={text:"",mood:null,guess:null}); }
function renderJPages(){
  const box=$("jPages"); box.textContent=""; const k=jDay, e=jData.entries[k]||{text:"",mood:null,guess:null};
  // left page: writing
  const L=document.createElement("div"); L.className="jpage jleft";
  const nav=document.createElement("div"); nav.className="jnav";
  const prev=document.createElement("button"); prev.type="button"; prev.className="btn small"; prev.textContent="‹"; prev.setAttribute("aria-label","Previous day");
  const next=document.createElement("button"); next.type="button"; next.className="btn small"; next.textContent="›"; next.setAttribute("aria-label","Next day"); next.disabled=k>=dk();
  const dt=document.createElement("div"); dt.className="jdate"; dt.innerHTML=""; const b=document.createElement("b"); b.textContent=parseDay(k).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"short"}); const sub=document.createElement("span"); sub.className="muted mono"; sub.textContent=hm(studied(k))+" studied"; dt.append(b,sub);
  prev.addEventListener("click",()=>{ jSaveNow(); jDay=shiftDay(jDay,-1); renderJPages(); jTouch(); });
  next.addEventListener("click",()=>{ jSaveNow(); jDay=shiftDay(jDay,1); renderJPages(); jTouch(); });
  nav.append(prev,dt,next);
  const ta=document.createElement("textarea"); ta.id="jText"; ta.className="jlines"; ta.value=e.text||""; ta.placeholder="Aaj kaisa raha? Kya achha hua, kya pareshaan kar raha hai…"; ta.setAttribute("aria-label","Diary entry for "+fmtDate(k));
  const saved=document.createElement("div"); saved.id="jSaved"; saved.className="muted jsaved"; saved.textContent=e.text?"Saved and locked away":"";
  ta.addEventListener("input",()=>{ const en=jEntry(k); en.text=ta.value; en.at=Date.now(); en.guess=guessMood(ta.value,k); jDirty=true; saved.textContent="Writing…"; renderJMood(); clearTimeout(jSaveT); jSaveT=setTimeout(jSaveNow,1200); jTouch(); });
  L.append(nav,ta,saved);
  // right page: mood + graph
  const Rp=document.createElement("div"); Rp.className="jpage jright";
  const mb=document.createElement("div"); mb.id="jMood"; Rp.append(mb);
  const gh=document.createElement("div"); gh.className="label"; gh.style.margin="16px 0 6px"; gh.textContent="Your mood across the run"; Rp.append(gh);
  const gr=document.createElement("div"); gr.id="jGraph"; Rp.append(gr);
  const ins=document.createElement("p"); ins.id="jInsight"; ins.className="jinsight"; Rp.append(ins);
  const tools=document.createElement("div"); tools.className="row"; tools.style.marginTop="12px";
  const cl=document.createElement("button"); cl.type="button"; cl.className="btn small"; cl.textContent="Close the diary"; cl.addEventListener("click",jClose);
  const cp=document.createElement("button"); cp.type="button"; cp.className="btn small"; cp.textContent="Change password"; cp.addEventListener("click",()=>jChangePw(Rp));
  tools.append(cl,cp); Rp.append(tools);
  box.append(L,Rp); renderJMood();
}
function renderJMood(){
  const box=$("jMood"); if(!box||!jData) return; box.textContent=""; const k=jDay, e=jData.entries[k]||{}, g=e.text?guessMood(e.text,k):null;
  const p=document.createElement("p"); p.className="jguess";
  if(e.mood){ p.append("Mood for this day: "); const b=document.createElement("b"); b.textContent=moodOf(e.mood).n; p.append(b,"."); }
  else if(g){ p.append("Agni thinks you're feeling "); const b=document.createElement("b"); b.textContent=moodOf(g.k).n.toLowerCase()+(g.also?" and a bit "+moodOf(g.also).n.toLowerCase():""); p.append(b,". Tap to confirm or pick another."); }
  else p.textContent="Write a few lines and Agni will guess your mood.";
  const chips=document.createElement("div"); chips.className="row jchips";
  MOODS.forEach(m=>{ const c=document.createElement("button"); c.type="button"; c.className="btn small"; c.textContent=m.n;
    const on=e.mood?e.mood===m.k:(g&&g.k===m.k); c.setAttribute("aria-pressed",String(!!on)); if(!e.mood&&g&&g.k===m.k) c.classList.add("guess");
    c.addEventListener("click",()=>{ const en=jEntry(k); en.mood=en.mood===m.k?null:m.k; jDirty=true; jSaveNow(); renderJMood(); jTouch();
      if(en.mood) say({sweet:"Noted: "+m.n.toLowerCase()+". Jaisa bhi feel ho raha hai, valid hai. Main saath hoon.",tough:m.n+" logged. Feelings note karo, phir kaam pe wapas.",toxic:m.n+"? Theek hai, diary ko pata chal gaya. Ab padhai ko bhi pata chalne de."}[tone()]); });
    chips.append(c); });
  box.append(p,chips); renderJGraph();
}
function renderJGraph(){
  const gr=$("jGraph"); if(!gr||!jData) return;
  const tk=dk(), days=dayList().filter(x=>x<=tk && x!==S.examDate); if(!days.length){ gr.textContent=""; return; }
  const W=400, H=180, l=62, r=14, t=10, bt=24, n=days.length, sx=i=>l+(n<2?(W-l-r)/2:i*(W-l-r)/(n-1)), sy=v=>t+(5-v)/4*(H-t-bt);
  const maxH=Math.max(12,...days.map(x=>studied(x)/3600e3));
  let s=`<svg viewBox="0 0 ${W} ${H}" class="jsvg" role="img" aria-label="Line graph of your mood each day, with study hours as bars">`;
  [5,4,3.5,2.5,1.5].forEach(v=>{ const m=MOODS.find(x=>x.v===v); s+=`<line x1="${l}" x2="${W-r}" y1="${sy(v)}" y2="${sy(v)}" stroke="var(--line)"/><text x="${l-8}" y="${sy(v)+4}" text-anchor="end" class="jax">${m.n}</text>`; });
  const bw=Math.max(3,Math.min(14,(W-l-r)/n*.55));
  days.forEach((x,i)=>{ const h=studied(x)/3600e3; if(h>0){ const bh=h/maxH*(H-t-bt); s+=`<rect x="${sx(i)-bw/2}" y="${H-bt-bh}" width="${bw}" height="${bh}" rx="2" fill="var(--focus)" opacity=".22"><title>${fmtDate(x)}: ${hm(studied(x))}</title></rect>`; } });
  const pts=days.map((x,i)=>{ const e=jData.entries[x], gg=e&&!e.mood&&e.text?guessMood(e.text,x):null; const mk=e&&(e.mood||(gg&&gg.k)); return mk?{i,x,v:moodOf(mk).v,m:moodOf(mk),guess:!e.mood}:null; });
  let d="", prev=null; pts.forEach(p=>{ if(!p){ prev=null; return; } d+=(prev?"L":"M")+sx(p.i).toFixed(1)+" "+sy(p.v).toFixed(1); prev=p; });
  if(d) s+=`<path d="${d}" fill="none" stroke="var(--hype)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach(p=>{ if(!p) return; s+=`<circle cx="${sx(p.i)}" cy="${sy(p.v)}" r="${p.x===jDay?6:4.2}" fill="${p.guess?"var(--card)":"var(--hype)"}" stroke="var(--hype)" stroke-width="2"><title>${fmtDate(p.x)}: ${p.m.n}${p.guess?" (Agni's guess)":""}</title></circle>`; });
  const lab=[0,Math.floor((n-1)/2),n-1].filter((v,i,a)=>a.indexOf(v)===i);
  lab.forEach(i=>{ s+=`<text x="${sx(i)}" y="${H-8}" text-anchor="middle" class="jax">${parseDay(days[i]).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}</text>`; });
  s+=`</svg>`; gr.innerHTML=s;
  // insight: mood on long days vs short days
  const rows=pts.filter(Boolean).map(p=>({v:p.v,h:studied(p.x)/3600e3}));
  const avg=a=>a.reduce((x,y)=>x+y.v,0)/a.length, near=v=>MOODS.reduce((a,b)=>Math.abs(b.v-v)<Math.abs(a.v-v)?b:a);
  const hi=rows.filter(r=>r.h>=10), lo=rows.filter(r=>r.h<10), ins=$("jInsight");
  if(hi.length>=2 && lo.length>=2){ const a=avg(hi), b=avg(lo);
    ins.textContent="On 10h+ days you're mostly "+near(a).n.toLowerCase()+"; on lighter days, "+near(b).n.toLowerCase()+"."+(a-b>=.7?" Studying more seems to lift you up.":b-a>=.7?" Long days are wearing you down, so plan proper breaks.":""); }
  else ins.textContent = rows.length ? "Keep writing. After a few long and short days, Agni will spot how study hours and mood connect." : "Bars are your study hours. Write an entry and your mood line starts here.";
}
function jChangePw(host){
  if(host.querySelector(".jchg")) return;
  const f=document.createElement("form"); f.className="jchg row";
  const a=document.createElement("input"); a.type="password"; a.placeholder="New password"; a.autocomplete="new-password"; a.setAttribute("aria-label","New password");
  const b2=document.createElement("input"); b2.type="password"; b2.placeholder="Type it again"; b2.autocomplete="new-password"; b2.setAttribute("aria-label","Type the new password again");
  const go=document.createElement("button"); go.type="submit"; go.className="btn small"; go.textContent="Save password";
  const m=document.createElement("span"); m.className="muted"; m.style.fontSize="12.5px";
  f.append(a,b2,go,m); host.append(f);
  f.addEventListener("submit",async e=>{ e.preventDefault(); if(a.value.length<4){ m.textContent="Use at least 4 characters."; return; } if(a.value!==b2.value){ m.textContent="They don't match."; return; }
    const salt=crypto.getRandomValues(new Uint8Array(16)), iter=250000, key=await deriveKey(a.value,salt,iter);
    localStorage.setItem(JKEY,JSON.stringify({v:1,salt:b64(salt),iter,data:await seal(key,jData)})); jKey=key; f.remove(); jTouch();
    say({sweet:"Naya password set. Ise yaad rakhna, warna main bhi nahi khol paunga!",tough:"Password badal gaya. Yaad rakhna.",toxic:"Naya password. Bhoolna mat, main recover nahi karta."}[tone()]); });
}
document.addEventListener("visibilitychange",()=>{ if(document.hidden) jClose(); });
$("jBook").addEventListener("pointerdown",()=>{ if(jKey) jTouch(); });
renderJCover();

/* ---------- my exams: hall-ticket rail under the countdown ---------- */
const EX_TYPES={
  exam:{label:"Exam",kind:"HALL TICKET",date:"Exam date",dateNo:"Exam date not announced",datePre:"Exam",ph:"e.g. JEE Main session 1",
    st:[["todo","Form pending","FORM DUE"],["applied","Applied","APPLIED"],["admit","Admit card","ADMIT CARD"],["done","Exam given","GIVEN"],["result","Result out","RESULT"]],
    quick:["Application no.","Roll no.","Centre","Shift / time","Fee","Admit card date","Result date","Portal link","Login ID"],
    notes:"Documents to carry, syllabus changes, travel plan…"},
  college:{label:"College application",kind:"APPLICATION",date:"Decision / interview date",dateNo:"Decision date not known",datePre:"Decision",ph:"e.g. Ashoka University · B.Sc. CS",
    st:[["todo","To apply","TO APPLY"],["applied","Applied","APPLIED"],["short","Shortlist","SHORTLISTED"],["interview","Interview","INTERVIEW"],["result","Decision","DECISION"]],
    quick:["Program","Application ID","Fee","Documents","Essay / SOP","Interview slot","Scholarship","Portal link","Login ID"],
    notes:"Essays to write, documents pending, why this college, contacts…"}};
const EX_OUT=[["","Waiting"],["admitted","Admitted 🎉"],["waitlist","Waitlisted"],["rejected","Not this time"]];
const exT=x=>EX_TYPES[x.type]||EX_TYPES.exam;
const exDays=k=>k?Math.round((parseDay(k)-parseDay(calKey()))/864e5):null;
const exRel=d=>d>1?"in "+d+" days":d===1?"tomorrow":d===0?"today":d===-1?"yesterday":(-d)+" days ago";
const exFmt=k=>parseDay(k).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
function el(t,c,txt){ const e=document.createElement(t); if(c) e.className=c; if(txt!=null) e.textContent=txt; return e; }
function exStIdx(x){ const i=exT(x).st.findIndex(s=>s[0]===x.status); return i<0?1:i; }
function exKey(x){ const i=exStIdx(x); if(i>=3) return "3"+(x.date||"9999"); return (i===0?"0"+(x.deadline||x.date||"9999"):"1"+(x.date||"9999")); }
function renderExams(){
  const rail=$("exRail"); rail.textContent=""; S.exams=S.exams||[];
  const list=S.exams.slice().sort((a,b)=>exKey(a)<exKey(b)?-1:1);
  // heading alert
  const due=list.filter(x=>exStIdx(x)===0 && x.deadline && exDays(x.deadline)>=0).sort((a,b)=>a.deadline<b.deadline?-1:1)[0];
  const al=$("exAlert"); al.textContent=""; al.className="chip";
  if(due){ const d=exDays(due.deadline); al.textContent=(d<=3?"⚠ ":"")+due.name+(due.type==="college"?" application closes ":" form closes ")+exRel(d); al.classList.add(d<=3?"bad":"warn"); }
  else if(list.length){ const ne=list.filter(x=>x.type!=="college").length, nc=list.length-ne; al.textContent=[ne?ne+" exam"+(ne>1?"s":""):"", nc?nc+" college"+(nc>1?"s":""):""].filter(Boolean).join(" · ")+" on the radar"; }
  else al.hidden=true;
  if(list.length) al.hidden=false;
  list.forEach(x=>{
    const T=exT(x), col=x.type==="college", si=exStIdx(x); let st=T.st[si];
    if(col && st[0]==="result" && x.outcome){ const o={admitted:"ADMITTED",waitlist:"WAITLIST",rejected:"NOT THIS TIME"}[x.outcome]; if(o) st=[st[0],st[1],o]; }
    const t=el("article","tix st-"+st[0]+(col?" college":"")+(x.outcome&&col&&st[0]==="result"?" out-"+x.outcome:""));
    const main=el("div","tmain");
    const top=el("div","ttop"); top.append(el("span","tkind",T.kind), el("span","tstamp",st[2])); main.append(top);
    main.append(el("h3","tname",x.name));
    main.append(el("div","tdate mono",x.date?T.datePre+" · "+exFmt(x.date):T.dateNo));
    // application deadline line
    const dl=el("div","tdl");
    if(x.deadline){ const d=exDays(x.deadline);
      if(si===0){ if(d<0){ dl.textContent=(col?"Application deadline passed · ":"Form deadline passed · ")+fmtDate(x.deadline); dl.classList.add("late"); }
        else { dl.textContent=(col?"Applications close ":"Form closes ")+exRel(d)+" · "+fmtDate(x.deadline); if(d<=3) dl.classList.add("hot"); else if(d<=10) dl.classList.add("warm"); } }
      else { dl.textContent=col?"✓ Application sent":"✓ Form submitted"; dl.classList.add("okd"); }
    } else if(si===0){ dl.textContent="Add the "+(col?"application":"form")+" deadline so Agni can nag you"; dl.classList.add("hint"); }
    else dl.hidden=true;
    main.append(dl);
    const info=(x.fields||[]).filter(f=>f.k&&f.v&&!/^https?:\/\//i.test(f.v)).slice(0,3);
    if(info.length){ const dlist=el("dl","tinfo"); info.forEach(f=>{ const w=el("div"); w.append(el("dt","",f.k), el("dd","mono",f.v)); dlist.append(w); }); main.append(dlist); }
    // status stepper
    const step=el("div","tstep"); step.setAttribute("role","group"); step.setAttribute("aria-label","Status of "+x.name);
    T.st.forEach((s,i)=>{ const b=el("button",(i<si?"past":i===si?"now":"")); b.type="button"; b.title=s[1]; b.setAttribute("aria-label",s[1]); b.setAttribute("aria-pressed",i===si);
      b.append(el("i")); b.append(el("span","",s[1]));
      b.addEventListener("click",()=>{ if(x.status===s[0]) return; x.status=s[0]; changed(); renderExams();
        const stamp=[...document.querySelectorAll("#exRail .tix")].find(n=>n.dataset.id===x.id); if(stamp){ stamp.classList.add("thud"); } });
      step.append(b); });
    main.append(step);
    const stub=el("div","tstub");
    const toApply=si===0 && x.deadline && exDays(x.deadline)>=0;
    const d=toApply?exDays(x.deadline):exDays(x.date);
    const unit=toApply?(col?"to apply":"to fill form"):col?"to decision":(d===1?"day left":"days left");
    if(col && st[0]==="result" && x.outcome){ stub.append(el("b","tbig",{admitted:"🎉",waitlist:"⏳",rejected:"✕"}[x.outcome])); stub.append(el("span","tunit",{admitted:"admitted",waitlist:"waitlist",rejected:"moving on"}[x.outcome])); stub.classList.add("over"); }
    else if(d==null){ stub.append(el("b","tbig tba","TBA")); stub.append(el("span","tunit","date")); }
    else if(d>=0){ stub.append(el("b","tbig mono",String(d))); stub.append(el("span","tunit",(toApply?(d===1?"day ":"days "):"")+unit)); if(d<=7) stub.classList.add("soon"); }
    else { stub.append(el("b","tbig","✓")); stub.append(el("span","tunit","done")); stub.classList.add("over"); }
    const link=(x.fields||[]).find(f=>/^https?:\/\//i.test(f.v||""));
    if(link){ const a=el("a","tlink","Portal ↗"); a.href=link.v; a.target="_blank"; a.rel="noopener noreferrer"; stub.append(a); }
    const ed=el("button","btn small tedit","Details"); ed.type="button"; ed.setAttribute("aria-label","Edit details of "+x.name); ed.addEventListener("click",()=>exEdit(x.id)); stub.append(ed);
    t.dataset.id=x.id; t.append(main,stub); rail.append(t);
  });
  const add=el("div","tix tadd"); add.append(el("b","","+"), el("span","",list.length?"Add another":"Add your first one"));
  [["exam","Exam"],["college","College"]].forEach(([k,l])=>{ const b=el("button","btn small",l); b.type="button"; b.addEventListener("click",()=>exEdit(null,k)); add.append(b); });
  add.append(el("small","muted","Deadlines, status, roll no, program, anything")); rail.append(add);
}
function exEdit(id,newType){
  const dlg=$("exDlg"), body=$("exDlgBody"); body.textContent="";
  const orig=id?S.exams.find(e=>e.id===id):null;
  const x=orig?JSON.parse(JSON.stringify(orig)):{id:Date.now().toString(36),type:newType||"exam",name:"",date:"",deadline:"",status:"todo",outcome:"",fields:[],notes:""};
  x.type=x.type||"exam";
  x.fields=x.fields||[];
  const h=el("h3"); body.append(h);
  const seg=el("div","exseg"); seg.setAttribute("role","group"); seg.setAttribute("aria-label","Type"); body.append(seg);
  const fld=(label,inp,cls)=>{ const l=el("label","fld"+(cls?" "+cls:"")); l.append(el("span","label",label),inp); return l; };
  const inp=(type,val,ph)=>{ const i=el("input"); i.type=type; i.value=val||""; if(ph) i.placeholder=ph; return i; };
  const nIn=inp("text",x.name); nIn.maxLength=80;
  const dIn=inp("date",x.date), lIn=inp("date",x.deadline);
  const sIn=el("select"), oIn=el("select"); EX_OUT.forEach(([k,l])=>{ const o=el("option","",l); o.value=k; oIn.append(o); }); oIn.value=x.outcome||"";
  const nF=fld("Name",nIn,"wide"), dF=fld("Date",dIn), lF=fld("Deadline",lIn), sF=fld("Status",sIn), oF=fld("Decision",oIn);
  const g=el("div","exgrid"); g.append(nF,dF,lF,sF,oF); body.append(g);
  const setLab=(f,t)=>{ f.querySelector(".label").textContent=t; };
  function applyType(){ const T=exT(x), col=x.type==="college";
    h.textContent=(orig?"Edit ":"New ")+(col?"college application":"exam");
    seg.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===x.type));
    setLab(nF,col?"College & program":"Exam name"); nIn.placeholder=T.ph; setLab(dF,T.date); setLab(lF,col?"Application deadline":"Form deadline");
    const cur=sIn.value||x.status; sIn.textContent=""; T.st.forEach(s=>{ const o=el("option","",s[1]); o.value=s[0]; sIn.append(o); });
    sIn.value=T.st.some(s=>s[0]===cur)?cur:(T.st.some(s=>s[0]===x.status)?x.status:"todo");
    oF.hidden=!(col && sIn.value==="result"); sF.classList.toggle("wide",oF.hidden);
    if(typeof nt!=="undefined") nt.placeholder=T.notes; if(typeof drawRows==="function") drawRows(); }
  [["exam","Exam"],["college","College application"]].forEach(([k,l])=>{ const b=el("button","btn small",l); b.type="button"; b.dataset.t=k; b.addEventListener("click",()=>{ x.type=k; applyType(); }); seg.append(b); });
  sIn.addEventListener("change",()=>{ oF.hidden=!(x.type==="college" && sIn.value==="result"); sF.classList.toggle("wide",oF.hidden); });
  body.append(el("div","label exlab","Details"));
  const rows=el("div","exfields"); body.append(rows);
  const sug=el("div","row exsug"); body.append(sug);
  function drawRows(){ rows.textContent=""; sug.textContent="";
    x.fields.forEach((f,i)=>{ const r=el("div","exrow");
      const k=inp("text",f.k,"Label"); k.maxLength=40; k.setAttribute("aria-label","Detail label"); k.addEventListener("input",()=>{ f.k=k.value; });
      const v=inp("text",f.v,"Value"); v.maxLength=300; v.setAttribute("aria-label",(f.k||"Detail")+" value"); v.addEventListener("input",()=>{ f.v=v.value; });
      const rm=el("button","btn small","✕"); rm.type="button"; rm.setAttribute("aria-label","Remove "+(f.k||"detail")); rm.addEventListener("click",()=>{ x.fields.splice(i,1); drawRows(); });
      r.append(k,v,rm); rows.append(r); });
    const have=new Set(x.fields.map(f=>(f.k||"").toLowerCase()));
    exT(x).quick.filter(l=>!have.has(l.toLowerCase())).forEach(l=>{ const b=el("button","btn small","+ "+l); b.type="button";
      b.addEventListener("click",()=>{ x.fields.push({k:l,v:""}); drawRows(); const ins=rows.querySelectorAll("input"); ins[ins.length-1].focus(); }); sug.append(b); });
    const c=el("button","btn small","+ Custom"); c.type="button"; c.addEventListener("click",()=>{ x.fields.push({k:"",v:""}); drawRows(); const ins=rows.querySelectorAll("input"); ins[ins.length-2].focus(); }); sug.append(c);
  }
  drawRows();
  body.append(el("div","label exlab","Notes"));
  const nt=el("textarea","exnotes"); nt.value=x.notes||""; nt.maxLength=4000; nt.setAttribute("aria-label","Notes"); body.append(nt);
  const msg=el("p","exmsg"); msg.setAttribute("aria-live","polite"); body.append(msg);
  const bar=el("div","row exbar");
  if(orig){ const del=el("button","btn small exdel","Delete"); del.type="button";
    del.addEventListener("click",()=>{ if(!del.dataset.arm){ del.dataset.arm=1; del.textContent="Tap again to delete"; return; } S.exams=S.exams.filter(e=>e.id!==id); changed(); renderExams(); dlg.close(); });
    bar.append(del); }
  const sp=el("span"); sp.style.flex="1"; bar.append(sp);
  const cancel=el("button","btn","Cancel"); cancel.type="button"; cancel.addEventListener("click",()=>dlg.close());
  const save=el("button","btn primary exsave",orig?"Save":"Add"); save.type="button";
  save.addEventListener("click",()=>{ const n=nIn.value.trim(); if(!n){ msg.textContent="Give it a name."; nIn.focus(); return; }
    x.name=n; x.date=dIn.value||""; x.deadline=lIn.value||""; x.status=sIn.value; x.outcome=(x.type==="college"&&sIn.value==="result")?oIn.value:""; x.notes=nt.value;
    x.fields=x.fields.map(f=>({k:(f.k||"").trim(),v:(f.v||"").trim()})).filter(f=>f.k||f.v);
    if(orig) Object.assign(orig,x); else { S.exams=S.exams||[]; S.exams.push(x); }
    changed(); renderExams(); dlg.close(); });
  bar.append(cancel,save); body.append(bar); applyType();
  if(dlg.showModal) dlg.showModal(); else dlg.setAttribute("open","");
  if(!orig) nIn.focus();
}
$("exDlg").addEventListener("click",e=>{ if(e.target===$("exDlg")) $("exDlg").close(); });
renderExams();

/* ---------- boot ---------- */
function renderAll(){ if(typeof renderExams==="function") renderExams(); syncPomoInputs(); $("examIn").value=S.examDate; renderTones(); renderSubjects(); renderGoals(); renderQuests(); renderMissions(); renderBars(); renderTop(); renderCal(); renderShelf(); render(); setMood(tone()); }
rollover(Date.now());
// past flame days (and badges) from before this feature: mark them quietly, no party for old days
Object.keys(S.days).forEach(k=>{ if(k<dk() && isFull(k) && !S.days[k].celebrated){ S.days[k].celebrated=true; S.days[k].sticker=S.days[k].sticker||STICKERS[Math.floor(Math.random()*STICKERS.length)]; } });
$("qGoalIn").value=qGoal();
questSweep(true);
checkBadges();
renderAll(); renderChat();
say(pick(tone()));
if(S.running) holdWake();
renderBrain();
setSync("Saved in this browser");
setInterval(tick, 500);
})();
