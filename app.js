(function(){
const GOAL_MS = 12*3600e3, RUN_START = "2026-12-01", LS = "mission6jan.v1", LSCHAT = "mission6jan.chat";
const $ = id => document.getElementById(id);

const QUOTES = {
  sweet: [
    "Tujhse hoga. Ek ek ghanta, ek ek eent. 6 Jan ko poora ghar khada milega.",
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
function defaults(){ return {v:1, examDate:"2027-01-06", days:{}, running:null, subjects:["Theory","Practice questions","Revision","Mock test"], curSubj:"Theory", missions:[], tone:"auto", pomo:{on:true,focus:50,brk:10}, breakUntil:0, updatedAt:0}; }
let S = defaults();
try { const raw = localStorage.getItem(LS); if (raw) S = Object.assign(defaults(), JSON.parse(raw)); } catch(e){}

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
function logTime(dir){
  const h=Math.max(0,Math.round(+$("logH").value||0)), m=Math.max(0,Math.round(+$("logM").value||0));
  const ms=(h*60+m)*60e3;
  if(!ms){ $("logMsg").textContent="Enter hours or minutes first."; return; }
  const d=day(dk()), subj=S.curSubj;
  if(dir>0){ addMs(dk(), subj, ms); $("logMsg").textContent="Added "+hm(ms)+" to "+subj+"."; }
  else {
    const take=Math.min(ms, d.ms); if(!take){ $("logMsg").textContent="Nothing logged today to remove."; return; }
    d.ms-=take; let rest=take;
    const order=[subj].concat(Object.keys(d.subj).filter(x=>x!==subj));
    for(const s of order){ const c=Math.min(rest, d.subj[s]||0); d.subj[s]=(d.subj[s]||0)-c; if(!d.subj[s]) delete d.subj[s]; rest-=c; if(!rest) break; }
    $("logMsg").textContent="Removed "+hm(take)+".";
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
  const nb=checkBadges(); if(nb.length){ renderShelf(nb.map(b=>b.id)); if(!cleared&&!lvlUp){ say("Naya badge unlock: "+nb.map(b=>b.name).join(", ")+"! Trophy shelf check kar.","sweet"); } }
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
}

/* ---------- badges ---------- */
const BADGES=[
  {id:"first", g:"1",    tier:"bronze", name:"First Flame",     how:"Finish your first 12-hour day"},
  {id:"s3",    g:"3",    tier:"bronze", name:"Hat-trick",       how:"3 flame days in a row", streak:3},
  {id:"back",  g:"↺",    tier:"bronze", name:"Comeback",        how:"Hit 12h the day after missing it"},
  {id:"list",  g:"✓",    tier:"bronze", name:"Checklist Champ", how:"A 12h day with 3+ targets, all ticked"},
  {id:"s7",    g:"7",    tier:"silver", name:"Week Warrior",    how:"7 flame days in a row", streak:7},
  {id:"f10",   g:"10",   tier:"silver", name:"Double Digits",   how:"10 flame days in total", full:10},
  {id:"h100",  g:"100h", tier:"silver", name:"Century",         how:"100 hours in total", hours:100},
  {id:"x14",   g:"14h",  tier:"silver", name:"Extra Mile",      how:"14+ hours in a single day"},
  {id:"early", g:"9pm",  tier:"silver", name:"Early Finisher",  how:"Hit 12h before 9 pm"},
  {id:"sun",   g:"Sun",  tier:"silver", name:"Sunday Grinder",  how:"A full 12h on a Sunday"},
  {id:"s14",   g:"14",   tier:"gold",   name:"Fortnight Fury",  how:"14 flame days in a row", streak:14},
  {id:"f25",   g:"25",   tier:"gold",   name:"Quarter Century", how:"25 flame days in total", full:25},
  {id:"h250",  g:"250h", tier:"gold",   name:"Iron Mind",       how:"250 hours in total", hours:250},
  {id:"s21",   g:"21",   tier:"gold",   name:"Habit Forged",    how:"21 flame days in a row", streak:21},
  {id:"s30",   g:"30",   tier:"legend", name:"Unstoppable",     how:"30 flame days in a row", streak:30},
  {id:"h400",  g:"400h", tier:"legend", name:"Exam Ready",      how:"400 hours in total", hours:400},
  {id:"q100",  g:"100Q", tier:"bronze", name:"Question Hunter", how:"Solve 100 questions in total"},
  {id:"fc1",   g:"FC",   tier:"bronze", name:"Full Clear",      how:"Finish every daily quest in one day"},
  {id:"dare1", g:"!",    tier:"bronze", name:"Daredevil",       how:"Complete Agni's dare"},
  {id:"half",  g:"3pm",  tier:"bronze", name:"Halfway Hero",    how:"6 hours done by 3 pm"},
  {id:"m1",    g:"M",    tier:"bronze", name:"Mission Accomplished", how:"Finish a mission before its deadline"},
  {id:"q500",  g:"500Q", tier:"silver", name:"Problem Slayer",  how:"Solve 500 questions in total"},
  {id:"qday",  g:"C",    tier:"silver", name:"Century Day",     how:"100 questions in a single day"},
  {id:"fc5",   g:"FC5",  tier:"silver", name:"Quest Master",    how:"5 full-clear days"},
  {id:"rise",  g:"↗",    tier:"silver", name:"On the Rise",     how:"Raise a mission score 3 times in a row"},
  {id:"dawn",  g:"7am",  tier:"silver", name:"Sunrise Scholar", how:"Press Start before 7 am"},
  {id:"lv5",   g:"L5",   tier:"silver", name:"Blaze",           how:"Reach level 5"},
  {id:"q1000", g:"1kQ",  tier:"gold",   name:"Thousand Strikes", how:"Solve 1,000 questions in total"},
  {id:"dare7", g:"7!",   tier:"gold",   name:"Agni's Favourite", how:"Complete 7 dares"},
  {id:"m3",    g:"M3",   tier:"gold",   name:"Serial Finisher", how:"Finish 3 missions on time"},
  {id:"fc15",  g:"FC15", tier:"gold",   name:"Quest Legend",    how:"15 full-clear days"},
  {id:"q2500", g:"2.5k", tier:"legend", name:"Question Machine", how:"Solve 2,500 questions in total"},
  {id:"lv10",  g:"L10",  tier:"legend", name:"Phoenix",         how:"Reach level 10"}
];
function badgeCtx(){
  const tk=dk(), keys=dayList().filter(k=>k<=tk && k!==S.examDate);
  let full=0,total=0,best=0,run=0,bestStreak=0,comeback=false,checklist=false,early=false,sunday=false,prev=null;
  keys.forEach(k=>{
    const ms=studied(k), f=ms>=GOAL_MS, d=S.days[k];
    total+=ms; best=Math.max(best,ms);
    if(f){
      full++; run++; bestStreak=Math.max(bestStreak,run);
      if(prev===false) comeback=true;
      if(parseDay(k).getDay()===0) sunday=true;
      if(d && d.goals && d.goals.length>=3 && d.goals.every(g=>g.done)) checklist=true;
      if(d && d.doneAt){ const t=new Date(d.doneAt); if(calKey(t)===k && t.getHours()<21) early=true; }
    } else if(k<tk) run=0;
    if(k<tk || f) prev=f;
  });
  let qT=0,qBest=0,clears=0,dares=0,half=false,dawn=false;
  Object.keys(S.days).forEach(k=>{ const d=S.days[k]; qT+=d.qs||0; qBest=Math.max(qBest,d.qs||0); if(d.clearAt) clears++;
    if(d.qDone) dares+=Object.keys(d.qDone).filter(x=>x.startsWith("dare:")).length;
    if(d.halfAt && hrOf(d.halfAt)<15 && hrOf(d.halfAt)>=DAY_CUTOFF_H) half=true;
    if(d.firstAt && hrOf(d.firstAt)<7 && hrOf(d.firstAt)>=4) dawn=true; });
  let onTime=0, rise=false;
  (S.missions||[]).forEach(m=>{ if(m.done>=m.n && m.wonAt && m.wonAt<=m.due) onTime++; const v=(m.scores||[]).map(x=>x.v); for(let i=3;i<v.length;i++) if(v[i]>v[i-1]&&v[i-1]>v[i-2]&&v[i-2]>v[i-3]) rise=true; });
  const lvl=levelOf(totalXp());
  return {full, totalH:total/3600e3, bestDayH:best/3600e3, bestStreak, run, comeback, checklist, early, sunday, qT, qBest, clears, dares, half, dawn, onTime, rise, lvl};
}
function earned(b,c){
  if(b.streak) return c.bestStreak>=b.streak;
  if(b.full) return c.full>=b.full;
  if(b.hours) return c.totalH>=b.hours;
  return {first:c.full>=1, back:c.comeback, list:c.checklist, x14:c.bestDayH>=14, early:c.early, sun:c.sunday,
    q100:c.qT>=100, q500:c.qT>=500, q1000:c.qT>=1000, q2500:c.qT>=2500, qday:c.qBest>=100, fc1:c.clears>=1, fc5:c.clears>=5, fc15:c.clears>=15,
    dare1:c.dares>=1, dare7:c.dares>=7, half:c.half, dawn:c.dawn, m1:c.onTime>=1, m3:c.onTime>=3, rise:c.rise, lv5:c.lvl>=5, lv10:c.lvl>=10}[b.id];
}
function checkBadges(){
  S.badges=S.badges||{};
  const c=badgeCtx(), fresh=BADGES.filter(b=>!S.badges[b.id] && earned(b,c));
  fresh.forEach(b=>S.badges[b.id]=dk());
  if(fresh.length) changed();
  return fresh;
}
function medal(b, opts){
  const el=document.createElement("div"); el.className="bdg t-"+b.tier+(opts&&opts.locked?" locked":"")+(opts&&opts.isNew?" new":"");
  const m=document.createElement("div"); m.className="medal"; m.textContent=b.g;
  const n=document.createElement("div"); n.className="nm"; n.textContent=b.name;
  const h=document.createElement("div"); h.className="hw"; h.textContent=opts&&opts.note?opts.note:b.how;
  el.append(m,n,h); el.title=b.name+": "+b.how; return el;
}
function renderShelf(newIds){
  const box=$("shelf"); box.textContent=""; S.badges=S.badges||{};
  let n=0;
  BADGES.forEach(b=>{ const on=!!S.badges[b.id]; if(on) n++;
    box.append(medal(b,{locked:!on, isNew:newIds&&newIds.includes(b.id), note:on?"Earned "+fmtDate(S.badges[b.id]):b.how})); });
  $("shCount").textContent=n+"/"+BADGES.length+" earned";
}
function renderNext(){
  const c=badgeCtx(), today=studied(), tk=dk();
  let best=null;
  BADGES.forEach(b=>{
    if(S.badges&&S.badges[b.id]) return;
    let have, need, unit;
    if(b.streak){ have=c.run; need=b.streak; unit="flame days in a row"; }
    else if(b.full){ have=c.full; need=b.full; unit="flame days"; }
    else if(b.hours){ have=c.totalH; need=b.hours; unit="hours"; }
    else return;
    const p=have/need; if(!best || p>best.p) best={b,p,have,need,unit};
  });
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
  if(best){
    const left = best.unit==="hours" ? Math.ceil(best.need-best.have)+" more hours" : (best.need-Math.floor(best.have))+" more "+best.unit;
    sub.textContent="Next badge: "+best.b.name+", "+left+". Streak right now: "+streakNow()+".";
  } else sub.textContent="Every badge earned. Absolute legend.";
}

/* ---------- 12h celebration ---------- */
const STICKERS=["Beast mode","Main character day","Absolute legend","Brain on fire","Topper energy","Iron focus","Sharma ji shook","Certified 12/12","Future you says thanks","No excuses day","Library ghost","Unbothered, focused","Syllabus slayer","Built different"];
const CHEERS={
  sweet:[
    "AAAH, 12 ghante complete! Main khushi se literally jal raha hoon. Aaj jo kiya hai, bahut log sirf sochte reh jaate hain. Streak ab {streak} din ki hai. Paani pi, thoda stretch kar, aur ek minute ke liye khud pe proud feel kar. Seriously, tu kamaal hai.",
    "Dekha? Ho gaya! 12 ghante, poore. Yeh calendar pe ek aur flame hai, aur har flame 6 Jan ko tera confidence banegi. {full} flame days ho gaye ab. Aaj ka title tera hai: \"{sticker}\". Main bahut proud hoon."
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
  if(fresh.length){ const lab=document.createElement("div"); lab.className="label"; lab.style.width="100%"; lab.textContent=fresh.length>1?"New badges unlocked":"New badge unlocked"; cb.append(lab); fresh.forEach(b=>cb.append(medal(b,{isNew:true}))); }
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
  say("Naya badge unlock: "+fresh.map(b=>b.name).join(", ")+"! Trophy shelf check kar.", "sweet");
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
  document.title=(S.running?hms(ms)+" · ":"")+"Mission 6 Jan";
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
  const q=questSummary(), earnedB=BADGES.filter(b=>S.badges&&S.badges[b.id]).map(b=>b.name);
  return "\nGame layer: level "+q.lvl+" ("+q.rank+"), "+q.xp+" XP, "+q.toNext+" XP to "+q.next+", +"+q.today+" XP today. Questions solved today: "+q.qs+"/"+q.qGoal+". Today's quests"+(q.clear?" (FULL CLEAR done)":"")+": "+q.list.map(x=>(x.done?"[x] ":x.missed?"[missed] ":"[ ] ")+x.t+(x.need>1&&!x.missed?" ("+Math.floor(x.have*10)/10+"/"+Math.floor(x.need*10)/10+")":"")).join("; ")+". Badges earned: "+(earnedB.join(", ")||"none yet")+" ("+earnedB.length+"/"+BADGES.length+"). If they ask what to do next, point at the closest unfinished quest.";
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
  const blob=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="mission-6-jan-backup-"+dk()+".json"; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$("importIn").addEventListener("change",e=>{
  const f=e.target.files&&e.target.files[0]; if(!f) return;
  f.text().then(t=>{ const data=JSON.parse(t); if(!data||typeof data!=="object"||!data.days) throw new Error("bad"); S=Object.assign(defaults(), data); changed(); rollover(Date.now()); renderAll(); setSync("Backup restored"); })
   .catch(()=>setSync("That file isn't a Mission 6 Jan backup"));
  e.target.value="";
});
$("chatForm").addEventListener("submit",e=>{ e.preventDefault(); const v=$("chatIn").value; $("chatIn").value=""; send(v); });
document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>send(b.dataset.q)));
$("clearChat").addEventListener("click",()=>{ chat=[]; saveChat(); renderChat(); });

/* ---------- boot ---------- */
function renderAll(){ syncPomoInputs(); $("examIn").value=S.examDate; renderTones(); renderSubjects(); renderGoals(); renderQuests(); renderMissions(); renderBars(); renderTop(); renderCal(); renderShelf(); render(); setMood(tone()); }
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
