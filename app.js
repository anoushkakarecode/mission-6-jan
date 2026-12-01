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
function defaults(){ return {v:1, examDate:"2027-01-06", days:{}, running:null, subjects:["Theory","Practice questions","Revision","Mock test"], curSubj:"Theory", tone:"auto", pomo:{on:true,focus:50,brk:10}, breakUntil:0, updatedAt:0}; }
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
function start(){ if(S.running) return; const n=Date.now(); S.running={start:n, blockStart:n, subj:S.curSubj}; S.breakUntil=0; changed(); holdWake(); ctx(); event("start"); render(); }
function pause(silent){ const r=S.running; if(!r) return; const n=Date.now(); rollover(n); addMs(dk(), r.subj, n-r.start); S.running=null; changed(); dropWake(); if(!silent) event("pause"); render(); }
$("startBtn").addEventListener("click",()=> S.running ? pause() : start());
$("subjSel").addEventListener("change",e=>{
  S.curSubj=e.target.value;
  if(S.running){ const n=Date.now(); rollover(n); addMs(dk(), S.running.subj, n-S.running.start); S.running.start=n; S.running.subj=S.curSubj; }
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
    cb.addEventListener("change",()=>{ g.done=cb.checked; changed(); renderGoals(); if(cb.checked && d.goals.every(x=>x.done)) say(tone()==="toxic"?"Saare targets done? Kaun ho tum aur humare student ko kahan le gaye?":"Saare targets done. Yahi toh chahiye tha!", tone()); });
    const sp=document.createElement("span"); sp.textContent=g.t;
    const x=document.createElement("button"); x.className="x"; x.textContent="×"; x.setAttribute("aria-label","Remove "+g.t);
    x.addEventListener("click",()=>{ d.goals.splice(i,1); changed(); renderGoals(); });
    li.append(cb,sp,x); ul.append(li);
  });
  if(!d.goals.length){ const li=document.createElement("li"); li.innerHTML='<span class="muted">Add 3 to 5 things you want finished by tonight.</span>'; ul.append(li); }
  $("goalCount").textContent = d.goals.filter(g=>g.done).length+"/"+d.goals.length;
}
$("goalForm").addEventListener("submit",e=>{ e.preventDefault(); const v=$("goalIn").value.trim(); if(!v) return; day(dk()).goals.push({t:v,done:false}); $("goalIn").value=""; changed(); renderGoals(); });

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
function renderCal(){
  const cal=$("cal"); cal.textContent="";
  ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].forEach(w=>{ const s=document.createElement("div"); s.className="dow"; s.textContent=w; cal.append(s); });
  const list=dayList(); if(!list.length) return;
  const off=(parseDay(list[0]).getDay()+6)%7; for(let i=0;i<off;i++) cal.append(document.createElement("div"));
  const tk=dk();
  list.forEach(k=>{
    const c=document.createElement("div"); c.className="cell"; const ms=studied(k);
    const isExam=k===S.examDate;
    if(isExam) c.classList.add("exam");
    else if(k>tk) c.classList.add("future");
    else if(ms>=GOAL_MS) c.classList.add("full");
    else if(ms>=8*3600e3) c.classList.add("l3");
    else if(ms>=4*3600e3) c.classList.add("l2");
    else if(ms>0) c.classList.add("l1");
    else if(k<tk) c.classList.add("miss");
    if(k===tk) c.classList.add("today");
    const b=document.createElement("b"); b.textContent=parseDay(k).getDate();
    const h=document.createElement("span"); h.className="h"; h.textContent= isExam?"EXAM":(k>tk?"":(ms?(ms/3600e3).toFixed(1)+"h":(k<tk?"0h":"")));
    c.title=fmtDate(k)+(isExam?" · exam day":" · "+hm(ms));
    c.append(b,h); cal.append(c);
  });
  // stats
  let total=0, full=0, best=0;
  list.forEach(k=>{ if(k>tk||k===S.examDate) return; const m=studied(k); total+=m; if(m>=GOAL_MS) full++; best=Math.max(best,m); });
  let streak=0; const d=parseDay(tk); if(studied(tk)<GOAL_MS) d.setDate(d.getDate()-1);
  while(dk(d)>=RUN_START && studied(dk(d))>=GOAL_MS){ streak++; d.setDate(d.getDate()-1); }
  $("stStreak").textContent=streak; $("stTotal").textContent=Math.round(total/3600e3*10)/10; $("stFull").textContent=full; $("stBest").textContent=(Math.round(best/3600e3*10)/10)+"h";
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
  if(!doneSaid && studied()>=GOAL_MS){ doneSaid=true; if(S.running){ chime(); event("done"); } }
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
  return "Live stats right now: studied today "+hm(studied())+" of 12h ("+$("pace").textContent+"). Timer is "+(S.running?"running on "+S.running.subj:"paused")+". Days left to the exam: "+$("daysLeft").textContent+". Exam date: "+fmtDate(S.examDate)+". Today's subjects: "+subj+". Targets done: "+d.goals.filter(g=>g.done).length+"/"+d.goals.length+(d.goals.length?" ("+d.goals.map(g=>(g.done?"[x] ":"[ ] ")+g.t).join("; ")+")":"")+". Full-12h-day streak: "+$("stStreak").textContent+". Local time: "+new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+".";
}
function prompt(){
  const t=tone();
  return "You are Agni, a little flame mascot who is the motivation coach on a student's study-timer page. The student committed to studying 12 hours every day from 1 Dec until a big exam. "+
  "Current tone: "+TONE_DESC[t]+" Stay in this tone. "+
  "Talk in Hinglish (Hindi in Latin script mixed with English) like Indian students talk, unless they write only in English. Sound like a real friend texting, not a bot: react to what they actually said first, then answer, then nudge them back to studying. Usually 3 to 6 sentences; go longer (a short plan, steps, or an explanation) when they ask for a plan, a study method, a concept, or when they're struggling. Vary your openings, never repeat a line you already used in this chat, and ask a short follow-up question when it helps the conversation. "+
  "You don't know their gender: use gender-neutral Hindi (imperatives like 'padh', 'baith', or 'tujhse hoga'), never 'karta/karti' style verbs about them. "+
  "Use the live stats when they help. You may help briefly with study planning or a quick concept, then push them back to studying. "+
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
  return {studiedMs:studied(), paceOk:studied()-expected()>=-30*60e3, h:hm(studied()), left:hm(left), leftMs:left, pace:$("pace").textContent, days:$("daysLeft").textContent, g:d.goals.filter(x=>x.done).length, gt:d.goals.length, subj:S.curSubj, subjects:S.subjects.slice(), focus:S.pomo.focus, brk:S.pomo.brk};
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
function renderAll(){ syncPomoInputs(); $("examIn").value=S.examDate; renderTones(); renderSubjects(); renderGoals(); renderBars(); renderTop(); renderCal(); render(); setMood(tone()); }
rollover(Date.now());
renderAll(); renderChat();
say(pick(tone()));
if(S.running) holdWake();
renderBrain();
setSync("Saved in this browser");
setInterval(tick, 500);
})();
