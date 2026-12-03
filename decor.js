/* Agni's house decor: 38 kawaii isometric die-cut stickers, the room and Agni himself.
   Pure SVG strings, no images. window.DECOR = { items:{id:{name,thx,svg}}, room(), agni(), defs } */
(function(){
"use strict";
const R=.866, f1=n=>Math.round(n*10)/10;
function mix(a,b,p){ const A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16);
  const c=[16,8,0].map(s=>Math.round(((A>>s)&255)*(1-p)+((B>>s)&255)*p));
  return "#"+((1<<24)|(c[0]<<16)|(c[1]<<8)|c[2]).toString(16).slice(1); }
const lt=(c,p)=>mix(c,"#ffffff",p), dkn=(c,p)=>mix(c,"#3b2440",p);
const ol=c=>dkn(c,.55);                                   // outline = deep plum version of the fill
const pt=p=>f1(p[0])+","+f1(p[1]);
const P=(F,a,b,z)=>[F[0]+(a-b)*R, F[1]-(a+b)*.5-(z||0)];
const S=(c,w)=>c==="none"?` stroke-linejoin="round" stroke-linecap="round"`:` stroke="${ol(c)}" stroke-width="${w||1.2}" stroke-linejoin="round" stroke-linecap="round"`;
const poly=(ps,c,x)=>`<polygon points="${ps.map(pt).join(" ")}" fill="${c}"${S(c)} ${x||""}/>`;
const path=(d,c,x)=>`<path d="${d}" fill="${c}"${S(c)} ${x||""}/>`;
const line=(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||1.2}" stroke-linecap="round" stroke-linejoin="round" ${x||""}/>`;
const ell=(x,y,rx,ry,c,o)=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${S(c)} ${o||""}/>`;
const dot=(x,y,r,c,o)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}" ${o||""}/>`;
const txt=(x,y,s,size,c,o)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-family="'Baloo 2','Comic Sans MS',system-ui,sans-serif" font-weight="800" text-anchor="middle" ${o||""}>${s}</text>`;
const g=(t,inner)=>`<g transform="${t}">${inner}</g>`;
// draw flat 2D art onto a face of an iso box (u across, v down)
const onR=(F,H,inner)=>{ const o=P(F,0,0,H); return g(`matrix(.866 -.5 0 1 ${pt(o).replace(","," ")})`,inner); };
const onL=(F,B,H,inner)=>{ const o=P(F,0,B,H); return g(`matrix(.866 .5 0 1 ${pt(o).replace(","," ")})`,inner); };
const onT=(F,H,inner)=>{ const o=P(F,0,0,H); return g(`matrix(.866 -.5 -.866 -.5 ${pt(o).replace(","," ")})`,inner); };
function box(F,A,B,H,c,o){ o=o||{};
  const top=o.top||lt(c,.3), L=o.left||c, Rt=o.right||dkn(c,.12);
  return poly([P(F,0,0,0),P(F,0,B,0),P(F,0,B,H),P(F,0,0,H)],L)
       + poly([P(F,0,0,0),P(F,A,0,0),P(F,A,0,H),P(F,0,0,H)],Rt)
       + poly([P(F,0,0,H),P(F,A,0,H),P(F,A,B,H),P(F,0,B,H)],top); }
// upright cylinder, (cx,cy) = centre of the bottom ellipse
function cyl(cx,cy,rx,h,c,o){ o=o||{}; const ry=rx*.5, x0=f1(cx-rx), x1=f1(cx+rx), t=f1(cy-h);
  const body=`M${x0} ${t}V${f1(cy)}A${f1(rx)} ${f1(ry)} 0 0 0 ${x1} ${f1(cy)}V${t}Z`;
  return path(body,c,o.op?`opacity="${o.op}"`:"")
    + `<path d="${body}" fill="url(#dcCyl)" stroke="none" ${o.op?`opacity="${o.op}"`:""}/>`
    + (o.noTop?"":ell(cx,cy-h,rx,ry,o.top||lt(c,.35),o.op?`opacity="${o.op}"`:"")); }
function face(x,y,s,o){ s=s||1; o=o||{}; const e=2.6*s, ex=5*s;
  const eyes = o.closed
    ? line(`M${f1(x-ex-1.6*s)} ${f1(y)}q${f1(1.6*s)} ${f1(1.4*s)} ${f1(3.2*s)} 0M${f1(x+ex-1.6*s)} ${f1(y)}q${f1(1.6*s)} ${f1(1.4*s)} ${f1(3.2*s)} 0`,"#3b2440",1.1*s)
    : o.happy
    ? line(`M${f1(x-ex-1.6*s)} ${f1(y+.6*s)}q${f1(1.6*s)} ${f1(-2.4*s)} ${f1(3.2*s)} 0M${f1(x+ex-1.6*s)} ${f1(y+.6*s)}q${f1(1.6*s)} ${f1(-2.4*s)} ${f1(3.2*s)} 0`,"#3b2440",1.1*s)
    : `<ellipse cx="${f1(x-ex)}" cy="${f1(y)}" rx="${f1(e*.62)}" ry="${f1(e*.8)}" fill="#3b2440"/><ellipse cx="${f1(x+ex)}" cy="${f1(y)}" rx="${f1(e*.62)}" ry="${f1(e*.8)}" fill="#3b2440"/>`
      + dot(x-ex+.6*s,y-.8*s,.7*s,"#fff")+dot(x+ex+.6*s,y-.8*s,.7*s,"#fff");
  return eyes
    + `<ellipse cx="${f1(x-ex-2.6*s)}" cy="${f1(y+2.8*s)}" rx="${f1(2.2*s)}" ry="${f1(1.3*s)}" fill="#ff7fa3" opacity=".55"/>`
    + `<ellipse cx="${f1(x+ex+2.6*s)}" cy="${f1(y+2.8*s)}" rx="${f1(2.2*s)}" ry="${f1(1.3*s)}" fill="#ff7fa3" opacity=".55"/>`
    + (o.o ? ell(x,y+2.6*s,1.2*s,1.5*s,"#c2456a") : line(`M${f1(x-1.6*s)} ${f1(y+2*s)}q${f1(.8*s)} ${f1(1.2*s)} ${f1(1.6*s)} 0q${f1(.8*s)} ${f1(1.2*s)} ${f1(1.6*s)} 0`,"#3b2440",.9*s)); }
const spark=(x,y,s,c)=>`<path class="sp" d="M${f1(x)} ${f1(y-5*s)}Q${f1(x+1*s)} ${f1(y-1*s)} ${f1(x+5*s)} ${f1(y)}Q${f1(x+1*s)} ${f1(y+1*s)} ${f1(x)} ${f1(y+5*s)}Q${f1(x-1*s)} ${f1(y+1*s)} ${f1(x-5*s)} ${f1(y)}Q${f1(x-1*s)} ${f1(y-1*s)} ${f1(x)} ${f1(y-5*s)}Z" fill="${c||"#fff"}" stroke="${c&&c!=="#fff"?ol(c):"#e8b4d8"}" stroke-width=".6"/>`;
const star=(x,y,r,c)=>{ let d=""; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*.45:r; d+=(i?"L":"M")+f1(x+rr*Math.cos(a))+" "+f1(y+rr*Math.sin(a)); } return path(d+"Z",c||"#ffd166"); };
const heart=(x,y,s,c)=>path(`M${f1(x)} ${f1(y+4*s)}C${f1(x-7*s)} ${f1(y-1*s)} ${f1(x-4*s)} ${f1(y-7*s)} ${f1(x)} ${f1(y-3*s)}C${f1(x+4*s)} ${f1(y-7*s)} ${f1(x+7*s)} ${f1(y-1*s)} ${f1(x)} ${f1(y+4*s)}Z`,c||"#ff8fab");
const shadow=(x,y,rx)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${f1(rx*.32)}" fill="#5a2d5c" opacity=".12"/>`;
const glow=(x,y,r,id)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id||"dcGlowY"})"/>`;
function flame(x,y,s,o){ o=o||{};
  return g(`translate(${f1(x)} ${f1(y)}) scale(${s})`,
    `<path d="M0-24C3-17 11-13 11-4A11 9 0 0 1-11-4C-11-9-7-12-5-16C-4.5-12-3-10-1-9C-2-15-1.5-20 0-24Z" fill="${o.c||"#ff7a45"}" stroke="${o.line===false?"none":"#c2410c"}" stroke-width="${f1(1.2/s)}" stroke-linejoin="round"/>
     <path d="M0-15C2-11 6-9 6-4A6 5 0 0 1-6-4C-6-8-2-10 0-15Z" fill="#ffb347"/>
     <path d="M0-9C1-7 3-6 3-3.5A3 3 0 0 1-3-3.5C-3-6-1-7 0-9Z" fill="#fff3b0"/>`
    + (o.face?face(0,-6,.7,o.face):"")); }
const pencil=(x1,y1,x2,y2,c)=>{ const a=Math.atan2(y2-y1,x2-x1), L=Math.hypot(x2-x1,y2-y1), deg=f1(a*180/Math.PI);
  return g(`translate(${f1(x1)} ${f1(y1)}) rotate(${deg})`,
    `<rect x="0" y="-2.4" width="${f1(L-6)}" height="4.8" rx="1" fill="${c}"${S(c,1)}/><rect x="2" y="-2.4" width="3" height="4.8" fill="${lt(c,.4)}" stroke="none"/>
     <path d="M${f1(L-6)} -2.4L${f1(L)} 0L${f1(L-6)} 2.4Z" fill="#ffe1b8"${S("#ffe1b8",1)}/><path d="M${f1(L-2)} -.8L${f1(L)} 0L${f1(L-2)} .8Z" fill="#3b2440"/>
     <rect x="-3" y="-2.4" width="3" height="4.8" rx="1.4" fill="#ff9eb5"${S("#ff9eb5",1)}/>`); };

/* ---------------- the 38 items ---------------- */
const ART={
/* ===== daily ===== */
lantern:()=> glow(60,70,40)+shadow(60,108,24)
  + box([60,110],18,18,6,"#c98b5e")
  + cyl(60,95,14,36,"#fff1c2",{op:.92,top:"#ffe9a8"})
  + flame(60,88,1.05,{face:{happy:1}})
  + line("M47 60V95M73 60V95","#d94f6a",2.2)+line("M60 66V101","#d94f6a",1.4,'opacity=".5"')
  + cyl(60,60,16,6,"#ff7a95")+cyl(60,54,9,4,"#ff9cb0")
  + line("M53 50C53 38 67 38 67 50","#d94f6a",2.4)
  + ell(60,101,15,4,"#ff7a95",'fill-opacity=".0"')
  + spark(26,44,.9,"#ffe48a")+spark(94,56,.7,"#ffe48a")+spark(88,30,.5,"#fff"),

books:()=> shadow(60,108,34)
  + box([56,108],34,24,10,"#9fcfff")+onR([56,108],10,`<rect x="2" y="1.8" width="30" height="6.4" rx="1" fill="#fffaf0" stroke="#c9b8a8" stroke-width=".6"/>`+line("M3 4h28M3 6.2h28","#e5d9cc",.5))
  + onL([56,108],24,10,`<rect x="0" y="3.6" width="24" height="2.8" fill="#ffe48a" stroke="none"/>`)
  + box([60,98],30,22,9,"#ffb3c7")+onR([60,98],9,`<rect x="2" y="1.6" width="26" height="5.8" rx="1" fill="#fffaf0" stroke="#c9b8a8" stroke-width=".6"/>`+line("M3 3.8h24M3 5.6h24","#e5d9cc",.5))
  + line("M74 92.5C75 98 76 101 75 104","#ff5d8f",2.2)
  + box([57,89],28,20,10,"#c7b5ff")+onR([57,89],10,`<rect x="2" y="1.8" width="24" height="6.4" rx="1" fill="#fffaf0" stroke="#c9b8a8" stroke-width=".6"/>`+line("M3 4h22M3 6.2h22","#e5d9cc",.5))
  + onL([57,89],20,10,face(10,5,.75))
  + onT([57,89],10,`<rect x="6" y="5" width="15" height="11" fill="#fff38a" stroke="#d9b94a" stroke-width=".7"/>`+txt(13.5,13.4,"50",7.5,"#e0527a"))
  + spark(22,60,.8,"#ffe48a")+spark(98,70,.6,"#c7b5ff"),

pencils:()=> shadow(60,108,26)
  + ell(60,74,15,7.5,"#d95b85")
  + pencil(54,78,40,34,"#ffd166")+pencil(60,78,62,28,"#9fdcff")+pencil(66,78,82,36,"#b8ecd1")+pencil(57,78,50,40,"#ff9e80")
  + `<path d="M64 78L74 40" stroke="#c7b5ff" stroke-width="5" stroke-linecap="round"/>` + dot(74.5,38.5,3.2,"#fff","stroke=\"#a08bd6\" stroke-width=\"1\"")
  + cyl(60,104,15,30,"#ff9cba",{noTop:1})
  + path("M45 74A15 7.5 0 0 0 75 74","none",'stroke="#d95b85" stroke-width="1.4"')
  + line("M45.5 82h29","#fff",2.2,'opacity=".7"')+line("M45.5 96h29","#fff",2.2,'opacity=".7"')
  + face(60,89,1)
  + g("translate(80 90) rotate(12)",`<rect x="0" y="0" width="22" height="18" rx="2" fill="#fff59d"${S("#fff59d",1)}/>`+txt(11,12.5,"100",9,"#e0527a")+`<rect x="7" y="-3" width="8" height="5" fill="#ffcad8" opacity=".9"/>`)
  + spark(26,58,.7,"#ffe48a"),

succulent:()=> shadow(60,108,22)
  + [[-150,"#9edfb3"],[-120,"#b8ecd1"],[-60,"#b8ecd1"],[-30,"#9edfb3"],[-95,"#a6e3c0"],[-80,"#c6f2da"]].map(([a,c])=>g(`translate(60 74) rotate(${a+90})`,ell(0,-12,4.6,12,c)+line("M0-4V-20","#7fc79a",.7))).join("")
  + [[-125,"#d4f7e2"],[-55,"#d4f7e2"],[-90,"#e1fbe9"]].map(([a,c])=>g(`translate(60 74) rotate(${a+90})`,ell(0,-8,3.6,8.5,c))).join("")
  + ell(60,64,3.6,3.6,"#ffb3d1")+dot(60,64,1.4,"#ffe48a")
  + cyl(60,106,15,22,"#f6a37b",{noTop:1})
  + cyl(60,85,17.5,5,"#f9b48f",{noTop:1})+ell(60,80,17.5,8.75,"#fbc6a6")
  + ell(60,80.5,14.5,6.5,"#8a5a44")
  + ell(60,77,9,4.5,"#c6f2da")
  + face(60,96,.95)
  + spark(30,64,.8,"#b8ecd1")+spark(90,50,.6,"#ffe48a"),

ljar:()=> glow(60,74,36)+shadow(60,108,22)
  + cyl(60,106,17,40,"#e6f6ff",{op:.75,top:"#f2fbff"})
  + path("M63 72L52 87H59L56 99L69 83H62L66 72Z","#ffd84a",'stroke-width="1.3"')
  + spark(50,76,.7,"#fff7b0")+spark(70,94,.55,"#fff7b0")+dot(66,78,1,"#fff7b0")
  + line("M47 72V98","#fff",2.6,'opacity=".75"')
  + `<rect x="48" y="86" width="0" height="0"/>`
  + cyl(60,66,18,7,"#ff9e80")+line("M44 62.5v5M50 64v5M56 64.5v5M64 64.5v5M70 64v5M76 62.5v5","#e47e60",.8)
  + path("M43 58Q60 50 77 58Q74 56 60 55Q46 56 43 58Z","#ffcad8")
  + g("translate(50 92)",`<rect x="0" y="0" width="20" height="10" rx="2" fill="#ffcad8"${S("#ffcad8",1)}/>`+txt(10,7.8,"DARE",6.3,"#c2456a"))
  + spark(26,50,1,"#ffe48a")+spark(96,62,.7,"#ffe48a"),

alarm:()=> shadow(60,108,26)
  + g("translate(92 34)",[0,45,90,135,180,225,270,315].map(a=>g(`rotate(${a})`,line("M0-11V-15","#ffb347",1.8))).join("")+dot(0,0,8.5,"#ffd166",`stroke="${ol("#ffd166")}" stroke-width="1.2"`))
  + line("M44 96L36 106M76 96L84 106","#c2456a",3)
  + g("translate(41 46) rotate(-35)",path("M-11 3A11 11 0 0 1 11 3Z","#ffe48a")+line("M0-8v-3","#c2456a",2))
  + g("translate(79 46) rotate(35)",path("M-11 3A11 11 0 0 1 11 3Z","#ffe48a")+line("M0-8v-3","#c2456a",2))
  + line("M60 47V40M55 40h10","#c2456a",2.2)
  + dot(63,75,25,dkn("#ff8aa8",.18))
  + `<circle cx="60" cy="74" r="25" fill="#ff8aa8"${S("#ff8aa8")}/>`
  + `<circle cx="60" cy="74" r="19.5" fill="#fffaf0"${S("#fffaf0",1)}/>`
  + [...Array(12)].map((_,i)=>g(`translate(60 74) rotate(${i*30})`,line(i%3?"M0-17v1.4":"M0-17.5v3","#c2456a",i%3?.8:1.4))).join("")
  + line("M60 74L67 78","#3b2440",2.2)+line("M60 74V60","#3b2440",1.6)+dot(60,74,1.8,"#ff5d8f")
  + face(60,84,.6,{closed:1})
  + spark(24,66,.7,"#fff"),

hourglass:()=> shadow(60,110,24)
  + cyl(60,108,20,5,"#d89c6c")
  + line("M60 50V102","#b67a4e",2.6)
  + path("M47 55C47 70 57 72 57 78C57 84 47 86 47 101L73 101C73 86 63 84 63 78C63 72 73 70 73 55Z","#e8f6ff",'fill-opacity=".75"')
  + path("M50.5 64C53 70 58 72 58 75.5L62 75.5C62 72 67 70 69.5 64Z","#ffb3c7",'stroke-width=".8"')
  + line("M60 76V96","#ffb3c7",1.4)
  + path("M48.5 101C50 92 56 89 60 89C64 89 70 92 71.5 101Z","#ffb3c7",'stroke-width=".8"')
  + line("M50 58C50 66 54 69 56 71","#fff",1.8,'opacity=".8"')
  + line("M44 52V104M76 52V104","#b67a4e",3)
  + cyl(60,53,20,5,"#e5aa7a")
  + dot(64,95,.8,"#fff")+dot(56,97,.7,"#fff")
  + g("translate(86 84)",`<rect x="0" y="0" width="16" height="10" rx="5" fill="#fff"${S("#ffcad8",1)}/>`+txt(8,7.6,"6h",6.5,"#e0527a"))
  + spark(28,50,.8,"#ffe48a"),

backpack:()=> shadow(60,110,26)
  + path("M41 62C41 50 79 50 79 62V100C79 105 76 107 72 107H48C44 107 41 105 41 100Z",dkn("#9fe3c8",.15),'transform="translate(4 -2)"')
  + pencil(66,60,74,34,"#ffd166")
  + path("M41 62C41 50 79 50 79 62V100C79 105 76 107 72 107H48C44 107 41 105 41 100Z","#a7ead0")
  + line("M50 54C50 44 70 44 70 54","#6fbf9f",3)
  + path("M43 62C43 56 77 56 77 62V70C77 72 75 73 73 73H47C45 73 43 72 43 70Z","#8fdcbc")
  + line("M48 67.5H72","#3b2440",1,'stroke-dasharray="2 1.6"')+dot(73,67.5,1.6,"#ffd166")
  + path("M46 82C46 79 74 79 74 82V100C74 102 72 104 70 104H50C48 104 46 102 46 100Z","#c8f4e2")
  + line("M48 86H72","#3b2440",1,'stroke-dasharray="2 1.6"')
  + face(60,93,.85)
  + line("M73 86V95","#c2456a",1)+flame(73,103,.32)
  + heart(52,77,.5,"#ff9eb5"),

moonlamp:()=> glow(60,64,40,"dcGlowP")+shadow(60,108,20)
  + cyl(60,107,16,7,"#c7b5ff")
  + line("M60 100V88","#a08bd6",3)
  + path("M66.7 38.9A26 26 0 1 0 85.1 70.7A21 21 0 0 1 66.7 38.9Z","#ffe89a")
  + face(55,68,.85,{closed:1})
  + path("M46 44C40 40 41 30 50 30C49 36 52 40 56 41Z","#c7b5ff",'opacity=".0"')
  + g("translate(52 40) rotate(-25)",path("M-10 6C-6-6 6-10 10-14C9-6 8 2 6 6Z","#b5dcff")+dot(10,-14.5,2.4,"#fff",`stroke="${ol("#b5dcff")}" stroke-width="1"`))
  + line("M90 22V34M100 22V44","#d6c6ff",.8)+star(90,38,4.4,"#fff38a")+star(100,48,3.4,"#ffd6e5")
  + txt(28,40,"z",9,"#a08bd6")+txt(22,30,"z",7,"#a08bd6")+txt(18,22,"z",5,"#a08bd6")
  + spark(30,84,.6,"#fff"),

teddy:()=> shadow(60,110,28)
  + ell(48,101,9,7,"#d9a273")+ell(72,101,9,7,"#d9a273")+ell(48,102,4.5,3.6,"#f6d3b0")+ell(72,102,4.5,3.6,"#f6d3b0")
  + ell(60,86,19,17,"#e0ad80")+ell(60,90,11,10,"#f6d3b0")
  + heart(60,89,.7,"#ff8fab")
  + ell(40,82,6,9,"#d9a273",'transform="rotate(25 40 82)"')+ell(80,82,6,9,"#d9a273",'transform="rotate(-25 80 82)"')
  + dot(40,46,7,"#e0ad80",`stroke="${ol("#e0ad80")}" stroke-width="1.2"`)+dot(80,46,7,"#e0ad80",`stroke="${ol("#e0ad80")}" stroke-width="1.2"`)
  + dot(40,46,3.6,"#f6b8c4")+dot(80,46,3.6,"#f6b8c4")
  + `<circle cx="60" cy="60" r="19" fill="#e9b88b"${S("#e9b88b")}/>`
  + ell(60,67,8,6,"#f6d3b0")+ell(60,64.5,2.6,1.8,"#3b2440")+line("M60 66.5v2M57.5 69q2.5 2 5 0","#3b2440",1)
  + dot(52.5,59,2.1,"#3b2440")+dot(67.5,59,2.1,"#3b2440")+dot(53.2,58.3,.7,"#fff")+dot(68.2,58.3,.7,"#fff")
  + `<ellipse cx="48" cy="65" rx="2.6" ry="1.5" fill="#ff7fa3" opacity=".55"/><ellipse cx="72" cy="65" rx="2.6" ry="1.5" fill="#ff7fa3" opacity=".55"/>`
  + g("translate(68 47) rotate(-30)",`<rect x="-9" y="-3.5" width="18" height="7" rx="3.5" fill="#ffd4b8"${S("#ffd4b8",1)}/><rect x="-3" y="-3.5" width="6" height="7" fill="#ffe8d8" stroke="none"/>`+dot(-6,-1,.5,"#e5a98a")+dot(-6,1,.5,"#e5a98a")+dot(6,-1,.5,"#e5a98a")+dot(6,1,.5,"#e5a98a"))
  + heart(92,40,.6)+heart(26,52,.45),

clipboard:()=> shadow(60,110,26)
  + g("rotate(-8 60 74)",
      `<rect x="40" y="38" width="44" height="66" rx="5" fill="${dkn("#d9a273",.15)}" transform="translate(3 2)"/>`
    + `<rect x="40" y="38" width="44" height="66" rx="5" fill="#d9a273"${S("#d9a273")}/>`
    + `<rect x="44" y="46" width="36" height="54" rx="2" fill="#fffaf0"${S("#fffaf0",1)}/>`
    + `<rect x="51" y="34" width="22" height="9" rx="3" fill="#cfd5e6"${S("#cfd5e6")}/>`+dot(62,37,2,"#fff")
    + txt(62,55,"TO-DO",6,"#e0527a")
    + [62,73,84].map((y,i)=>`<rect x="48" y="${y-4}" width="6" height="6" rx="1.4" fill="${["#ffcad8","#c8f4e2","#ffe89a"][i]}"${S("#ffb3c7",.9)}/>`+line(`M49 ${y-1}l2 2l4.5-5.5`,"#e0527a",1.6)+line(`M58 ${y-1}H${[76,72,74][i]}`,"#c9b8d8",1.6)).join("")
    + line("M48 95H75","#e9dff0",1.4,'stroke-dasharray="3 2"'))
  + pencil(76,104,96,80,"#ff9eb5")
  + spark(28,44,.8,"#ffe48a")+heart(94,52,.5),

mug:()=> shadow(60,110,30)
  + line("M50 52C46 46 54 42 50 36M58 50C54 44 62 40 58 34M66 52C62 46 70 42 66 36","#e9d8f0",2.2)
  + path("M73 74C86 72 88 94 73 92","none",`stroke="${ol("#ffd6a5")}" stroke-width="7.5"`)
  + path("M73 74C86 72 88 94 73 92","none",'stroke="#ffd6a5" stroke-width="4.6"')
  + cyl(56,106,18,34,"#ffd6a5",{noTop:1})
  + ell(56,72,18,9,"#ffe7c7")+ell(56,72.5,15,7,"#9b6244")
  + heart(56,72.5,.7,"#f2d2b0")
  + g("translate(56 92)",[0,60,120,180,240,300].map(a=>g(`rotate(${a})`,line("M0-7V-9.5","#ff9e5e",1.4))).join("")+dot(0,0,5,"#ffd166",`stroke="${ol("#ffd166")}" stroke-width="1"`))
  + txt(56,102.5,"SUN",5.2,"#d0673a")
  + `<circle cx="86" cy="98" r="11" fill="#e8b878"${S("#e8b878")}/>`+path("M93 89A5 5 0 0 0 97 96A11 11 0 0 0 93 89Z","#fffaf0",'stroke="none"')
  + dot(82,94,1.6,"#7a4a32")+dot(88,102,1.6,"#7a4a32")+dot(80,102,1.4,"#7a4a32")+dot(89,95,1.2,"#7a4a32")
  + spark(28,58,.7,"#ffe48a"),

fishbowl:()=> shadow(60,110,28)
  + cyl(60,108,18,6,"#d6c6ff")
  + `<circle cx="60" cy="72" r="30" fill="#eaf6ff" fill-opacity=".7"${S("#b5dcff")}/>`
  + path("M33.5 58A30 30 0 1 0 86.5 58Z","#9fd4ff",'fill-opacity=".85" stroke="none"')
  + ell(60,58,26.5,5,"#c6e6ff",'stroke-width=".8"')
  + ell(48,96,5,3,"#ffcad8")+ell(56,98,4,2.4,"#d6c6ff")+ell(70,97,5,3,"#fff59d")+ell(64,99,3,2,"#b8ecd1")
  + line("M44 96C40 88 48 82 43 74M47 96C49 86 44 80 48 72","#7fd1a0",2.6)
  + g("translate(64 78)",path("M-10 0C-6-7 6-7 9 0C6 7-6 7-10 0Z","#ff9e57")+path("M9 0L16-6L15 0L16 6Z","#ffb879")+path("M-2-5L2-10L4-4Z","#ffb879")+dot(-5,-1,1.5,"#3b2440")+dot(-4.6,-1.5,.5,"#fff")+`<ellipse cx="-5" cy="2" rx="1.6" ry="1" fill="#ff7fa3" opacity=".6"/>`)
  + `<circle cx="55" cy="68" r="1.8" fill="none" stroke="#fff" stroke-width=".8"/><circle cx="52" cy="62" r="1.2" fill="none" stroke="#fff" stroke-width=".7"/>`
  + ell(60,46,15,4,"#eaf6ff",'stroke-width="1"')
  + line("M38 66C38 58 43 52 48 49","#fff",2.4,'opacity=".8"')
  + spark(92,40,.7,"#b5dcff"),

trophy:()=> glow(60,64,36)+shadow(60,110,22)
  + box([60,110],18,18,8,"#c98b5e")+onR([60,110],8,`<rect x="3" y="2" width="12" height="4" rx="1" fill="#ffd166" stroke="none"/>`)
  + line("M60 92V80","#e2a93b",3.4)
  + path("M52 92h16l-2-4h-12Z","#ffcf4d")
  + path("M44 48H76V58C76 70 68 78 60 78C52 78 44 70 44 58Z","#ffd35a")
  + path("M44 52C34 52 36 66 47 66M76 52C86 52 84 66 73 66","none",`stroke="${ol("#ffd35a")}" stroke-width="5"`)
  + path("M44 52C34 52 36 66 47 66M76 52C86 52 84 66 73 66","none",'stroke="#ffd35a" stroke-width="2.6"')
  + ell(60,48,16,4,"#ffe48a")
  + line("M49 54C49 62 51 68 55 72","#fff",2.4,'opacity=".7"')
  + star(60,61,6.5,"#fff38a")
  + txt(60,104.5,"PB",5.4,"#fff")
  + spark(30,40,.9,"#ffe48a")+spark(92,46,.7,"#fff"),

wardrobe:()=> { const F=[51,112]; let s=shadow(62,112,30);
  s+=box(P(F,2,2,0),3,3,5,"#c98b5e")+box(P(F,31,2,0),3,3,5,"#c98b5e");
  s+=box(P(F,0,0,5),36,16,66,"#ffe0ea",{right:"#ffd3e0",top:"#fff0f5"});
  s+=onR(P(F,0,0,5),66,`<rect x="2" y="3" width="15.5" height="44" rx="2" fill="#ffeef4" stroke="#d9577f" stroke-width=".7"/><rect x="18.5" y="3" width="15.5" height="44" rx="2" fill="#ffeef4" stroke="#d9577f" stroke-width=".7"/>`
    +`<path d="M5 12Q9.75 5 14.5 12V40H5Z" fill="none" stroke="#ffb3c7" stroke-width=".8"/><path d="M21.5 12Q26.25 5 31 12V40H21.5Z" fill="none" stroke="#ffb3c7" stroke-width=".8"/>`
    +`<circle cx="15.5" cy="26" r="1.3" fill="#ffd35a" stroke="#b8860b" stroke-width=".4"/><circle cx="20.5" cy="26" r="1.3" fill="#ffd35a" stroke="#b8860b" stroke-width=".4"/>`
    +`<rect x="2" y="50" width="32" height="13" rx="2" fill="#ffd3e0" stroke="#d9577f" stroke-width=".7"/><rect x="14" y="55" width="8" height="2.4" rx="1.2" fill="#ffd35a"/>`
    +`<path d="M18 9.5c-1.6-1.6-3.6.2-2 1.8L18 13.2l2-1.9c1.6-1.6-.4-3.4-2-1.8z" fill="#ff8fab"/>`);
  s+=box(P(F,-1.5,-1.5,71),39,19,4,"#ffb3c7",{top:"#ffcad8"});
  const t=P(F,24,9,75); s+=cyl(t[0],t[1],6,6,"#c7b5ff")+ell(t[0],t[1]-6,6,3,"#d6c6ff")+line(`M${f1(t[0]-6)} ${f1(t[1]-3)}h12`,"#ffe48a",1.4);
  const h=P(F,0,8,52); s+=line(`M${f1(h[0])} ${f1(h[1])}l-3 1.5`,"#b0a090",1.2)+g(`translate(${f1(h[0]-6)} ${f1(h[1]+8)})`,path("M-5-6L5-6L6 8L-6 8Z","#9fcfff")+line("M-3-6Q0-10 3-6","#7aa7ff",1));
  return s+spark(22,40,.8,"#ffe48a")+heart(100,56,.55); },

sofa:()=> { const F=[46,108]; let s=shadow(60,108,40);
  s+=box(P(F,2,16,0),3,3,5,"#9a6a4a")+box(P(F,45,16,0),3,3,5,"#9a6a4a");
  s+=box(P(F,0,16,4),50,6,32,"#a9d8f0",{right:"#97cde8"});
  s+=onR(P(F,0,16,4),32,[10,25,40].map(u=>dot(u,10,1,"#6fa8c8")).join(""));
  s+=box(P(F,44,0,4),6,16,18,"#a9d8f0");
  s+=box(P(F,6,0,4),38,16,10,"#bfe3f5");
  s+=box(P(F,7,1,14),18,14,4,"#d4eefa",{top:"#e4f6ff"})+box(P(F,25,1,14),18,14,4,"#d4eefa",{top:"#e4f6ff"});
  s+=box(P(F,0,0,4),6,16,18,"#a9d8f0",{left:"#b6def2"});
  s+=box(P(F,2,2,0),3,3,4,"#9a6a4a")+box(P(F,45,2,0),3,3,4,"#9a6a4a");
  const c1=P(F,14,12,26), c2=P(F,36,12,26);
  s+=g(`translate(${f1(c1[0])} ${f1(c1[1])}) rotate(-10)`,`<rect x="-8" y="-8" width="16" height="15" rx="4" fill="#ffcad8"${S("#ffcad8")}/>`+heart(0,0,.6,"#fff"));
  s+=g(`translate(${f1(c2[0])} ${f1(c2[1])}) rotate(8)`,`<rect x="-8" y="-8" width="16" height="15" rx="4" fill="#fff38a"${S("#fff38a")}/>`+star(0,0,4,"#fff"));
  const b=P(F,40,6,18); s+=path(`M${f1(b[0]-6)} ${f1(b[1]-2)}L${f1(b[0]+10)} ${f1(b[1]-9)}L${f1(b[0]+12)} ${f1(b[1]+6)}L${f1(b[0]-3)} ${f1(b[1]+14)}Z`,"#c7b5ff",'stroke-width="1"');
  return s+spark(22,46,.8,"#ffe48a")+spark(102,60,.6,"#b5dcff"); },

/* ===== rare ===== */
armchair:()=> shadow(62,110,36)
  + box(P([60,108],2,24,0),3,3,6,"#9a6a4a")+box(P([60,108],32,24,0),3,3,6,"#9a6a4a")
  + box(P([60,104],0,26,0),36,7,40,"#ff9fb8",{right:"#ff8fab"})
  + onR(P([60,104],0,26,0),40,[8,18,28].map(u=>[10,22].map(v=>dot(u,v,1.2,"#d9577f")).join("")).join("")+line("M4 34H32","#ffcad8",1.4))
  + box(P([60,104],30,0,0),6,26,24,"#ff9fb8")
  + box(P([60,104],6,0,0),24,26,15,"#ffb3c7",{top:"#ffd4e0"})
  + box(P([60,104],0,0,0),6,26,24,"#ff9fb8",{left:"#ffadc2",top:"#ffc7d6"})
  + box(P([60,108],2,2,0),3,3,4,"#9a6a4a")+box(P([60,108],32,2,0),3,3,4,"#9a6a4a")
  + g("translate(66 78) rotate(8)",heart(0,0,1.4,"#fff2a8"))
  + spark(26,40,.8,"#ffe48a")+spark(98,50,.6,"#ffcad8"),

floorlamp:()=> glow(60,66,34)+shadow(60,110,24)
  + line("M60 64L46 108M60 64L74 108M60 64L62 104","#9a6a4a",2.6)
  + line("M60 64V40","#c59a6a",2.6)
  + ell(60,64,3,1.6,"#c59a6a")
  + `<path d="M44 66L76 66L60 98Z" fill="url(#dcGlowY)" opacity=".5"/>`
  + path("M44 30H76L84 58H36Z","#ffd6a5")
  + [42,52,60,68,78].map(x=>line(`M${x} 32L${x+(x-60)*.25} 57`,"#f2b97f",.8)).join("")
  + ell(60,30,16,3.4,"#ffe7c7")+ell(60,58,24,4.6,"#ffbf87",'fill-opacity=".9"')
  + [38,46,54,62,70,78].map(x=>line(`M${x} 61V65`,"#ff9eb5",1.6)+dot(x,66,1.4,"#ff9eb5")).join("")
  + line("M70 60V74","#b0a090",.8)+dot(70,75,1.6,"#ffd166")
  + spark(24,40,.8,"#ffe48a")+spark(96,82,.6,"#fff"),

desk:()=> { const F=[48,110]; let s=shadow(62,110,40);
  [[44,24],[0,24],[44,0],[0,0]].forEach(([a,b],i)=>{ if(i===2) s+=box(P(F,30,0,18),16,26,9,"#f2c08f")+onR(P(F,30,0,18),9,`<rect x="3" y="2" width="10" height="5" rx="1" fill="#e5a873" stroke="none"/>`+dot(8,4.5,1,"#fff2a8")); s+=box(P(F,a,b,0),3,3,28,"#c98b5e"); });
  s+=box(P(F,0,0,28),48,28,4,"#e8b88a",{top:"#f6d3b0"});
  s+=box(P(F,8,8,32),20,14,1.6,"#cfd5e6");
  s+=poly([P(F,8,21,33.6),P(F,28,21,33.6),P(F,28,23,47),P(F,8,23,47)],"#9aa3c7");
  s+=poly([P(F,10,21.4,35.5),P(F,26,21.4,35.5),P(F,26,22.8,45.3),P(F,10,22.8,45.3)],"#b5dcff",'stroke-width=".6"');
  const c=P(F,18,22,40.5); s+=flame(c[0],c[1]+5,.28,{line:false});
  const m=P(F,38,16,32); s+=cyl(m[0],m[1],4,7,"#ffb3c7")+ell(m[0],m[1]-7,3,1.4,"#9b6244",'stroke="none"');
  const k=P(F,36,4,32); s+=box(k,8,6,2.2,"#c7b5ff")+box(P(k,0,0,2.2),7,5,2,"#ffe48a");
  const pl=P(F,6,22,32); s+=cyl(pl[0],pl[1],3.4,5,"#f6a37b")+ell(pl[0]-2,pl[1]-10,2.4,5,"#9edfb3",'transform="rotate(-20 '+f1(pl[0]-2)+' '+f1(pl[1]-10)+')"')+ell(pl[0]+2,pl[1]-10,2.4,5,"#b8ecd1",'transform="rotate(20 '+f1(pl[0]+2)+' '+f1(pl[1]-10)+')"');
  return s+spark(22,40,.8,"#ffe48a")+spark(100,36,.6,"#b5dcff"); },

bookshelf:()=> { const F=[51,112]; let s=shadow(62,112,30);
  s+=box(F,34,14,74,"#e3b083",{right:"#d9a273"});
  const cols=["#ff9fb8","#9fcfff","#ffe48a","#b8ecd1","#c7b5ff","#ff9e80"];
  let inner=`<rect x="2" y="3" width="30" height="69" rx="1" fill="#b77d55" stroke="none"/>`;
  [3,26,49].forEach((y,j)=>{ let x=3.5; for(let i=0;i<6 && x<30;i++){ const w=[3,4,2.6,3.6,3.2,4.4][(i+j*2)%6], h=[16,19,14,18,17,15][(i+j)%6], c=cols[(i+j*3)%6];
      if(j===1&&i===4){ inner+=`<rect x="${x}" y="${y+20-h}" width="${w}" height="${h}" fill="${c}" stroke="${ol(c)}" stroke-width=".5" transform="rotate(14 ${x} ${y+20})"/>`; x+=w+4; continue; }
      inner+=`<rect x="${f1(x)}" y="${y+20-h}" width="${w}" height="${h}" fill="${c}" stroke="${ol(c)}" stroke-width=".5"/><rect x="${f1(x)}" y="${y+23-h}" width="${w}" height="1.4" fill="#fff" opacity=".6"/>`; x+=w+.6; } });
  inner+=`<rect x="0" y="22.5" width="34" height="3" fill="#e8b88a" stroke="#9a6a4a" stroke-width=".5"/><rect x="0" y="45.5" width="34" height="3" fill="#e8b88a" stroke="#9a6a4a" stroke-width=".5"/>`;
  inner+=`<circle cx="25" cy="66" r="3" fill="#fff59d" stroke="#d9b94a" stroke-width=".5"/>`;
  s+=onR(F,74,inner);
  const t=P(F,10,7,74); s+=cyl(t[0],t[1],5,7,"#ffb3c7")+face(t[0],t[1]-3.4,.35)
    + line(`M${f1(t[0]-3)} ${f1(t[1]-7)}C${f1(t[0]-10)} ${f1(t[1]+2)} ${f1(t[0]-12)} ${f1(t[1]+10)} ${f1(t[0]-10)} ${f1(t[1]+20)}`,"#7fc79a",1.4)
    + [0,7,14].map(d=>ell(t[0]-9-(d>7?2:0),t[1]+d,2.2,1.4,"#9edfb3")).join("")
    + ell(t[0]+1,t[1]-11,2.4,5,"#b8ecd1")+ell(t[0]+5,t[1]-9,2.2,4.4,"#9edfb3",`transform="rotate(30 ${f1(t[0]+5)} ${f1(t[1]-9)})"`);
  const t2=P(F,26,6,74); s+=box(t2,6,5,6,"#c7b5ff")+box(P(t2,0,0,6),6,5,3,"#ffe48a");
  return s+spark(100,38,.8,"#ffe48a"); },

gclock:()=> { const F=[54,112]; let s=shadow(60,112,24);
  s+=box(F,20,14,66,"#c98b5e",{right:"#b77d55"});
  s+=onR(F,66,`<circle cx="10" cy="14" r="8" fill="#fffaf0" stroke="#7a4a32" stroke-width="1"/>`
    +[...Array(12)].map((_,i)=>`<line x1="10" y1="7.5" x2="10" y2="${i%3?8.4:9.2}" stroke="#7a4a32" stroke-width="${i%3?.5:.9}" transform="rotate(${i*30} 10 14)"/>`).join("")
    +`<path d="M10 14L10 9M10 14L13.5 15.5" stroke="#3b2440" stroke-width="1" stroke-linecap="round"/>`
    +`<rect x="4" y="27" width="12" height="30" rx="5" fill="#f6e3c8" stroke="#7a4a32" stroke-width=".8"/>`
    +`<path d="M10 28V48" stroke="#e2a93b" stroke-width="1"/><circle cx="10" cy="50" r="3.2" fill="#ffd35a" stroke="#b8860b" stroke-width=".6"/>`
    +`<rect x="1" y="61" width="18" height="2" fill="#e3b083"/>`);
  const t=P(F,0,0,66); s+=box(t,20,14,5,"#e3b083");
  const p=P(F,10,7,71); s+=path(`M${f1(p[0]-10)} ${f1(p[1]+2)}Q${f1(p[0])} ${f1(p[1]-14)} ${f1(p[0]+10)} ${f1(p[1]+2)}Z`,"#d9a273")+star(p[0],p[1]-6,3.4,"#ffd35a");
  const fc=P(F,0,7,40); s+=onL(F,14,66,`<rect x="3" y="8" width="8" height="44" rx="1" fill="#b77d55" stroke="none" opacity=".5"/>`);
  return s+txt(88,40,"tik",6.5,"#c98b5e")+txt(94,50,"tok",6.5,"#c98b5e")+spark(26,44,.8,"#ffe48a")+spark(30,90,.6,"#fff"); },

easel:()=> shadow(60,110,30)
  + line("M48 70L36 108M72 70L84 108M60 60L64 104","#c98b5e",3)
  + `<rect x="31" y="27" width="58" height="50" rx="3" fill="#d6c6ff"${S("#d6c6ff")} transform="rotate(-3 60 52)"/>`
  + `<rect x="35" y="31" width="50" height="42" rx="2" fill="#fffefa"${S("#fffefa",.8)} transform="rotate(-3 60 52)"/>`
  + g("rotate(-3 60 52)", txt(52,45,"x²+2x=8",7,"#7aa7ff")+txt(48,57,"∫ dx",7,"#ff8fab")+line("M40 62h14M40 66h10","#b8ecd1",1.6)
    + g("translate(72 61) rotate(-8)",`<circle r="8" fill="none" stroke="#ff5d8f" stroke-width="1.4"/>`+txt(0,2.6,"100",6.4,"#ff5d8f"))
    + line("M76 38l3 3l5-6","#38c172",1.8))
  + `<rect x="34" y="76" width="54" height="4" rx="1.5" fill="#c98b5e"${S("#c98b5e",1)} transform="rotate(-3 60 52)"/>`
  + `<rect x="44" y="73" width="10" height="3" rx="1.2" fill="#ff8fab"/><rect x="58" y="72.4" width="10" height="3" rx="1.2" fill="#7aa7ff"/>`
  + spark(24,36,.8,"#ffe48a")+spark(98,30,.6,"#c7b5ff"),

globe:()=> shadow(60,110,24)
  + cyl(60,108,17,6,"#c98b5e")
  + line("M60 102V86","#e2a93b",3)
  + `<circle cx="60" cy="58" r="23" fill="#8fd0ff"${S("#8fd0ff")}/>`
  + g("rotate(-20 60 58)",
      path("M45 46C50 40 58 42 57 49C56 54 50 52 48 57C46 60 41 56 42 51Z","#9ee6a8",'stroke-width=".8"')
    + path("M62 40C70 38 76 44 74 50C72 54 66 52 64 48Z","#b8ecd1",'stroke-width=".8"')
    + path("M60 60C66 58 72 62 70 70C68 76 62 76 61 70C60 66 57 63 60 60Z","#9ee6a8",'stroke-width=".8"')
    + line("M38 58H82","#fff",.6,'opacity=".6"')+ell(60,58,23,8,"none",'stroke="#fff" stroke-opacity=".5" stroke-width=".6" fill="none"'))
  + path("M70 37C80 43 84 54 81 65","none",'stroke="#fff" stroke-width="2.6" opacity=".6"')
  + path("M35 52A27 27 0 0 1 83 72","none",`stroke="${ol("#ffd35a")}" stroke-width="5"`)
  + path("M35 52A27 27 0 0 1 83 72","none",'stroke="#ffd35a" stroke-width="3"')
  + dot(60,30,2.2,"#ffd35a",`stroke="${ol("#ffd35a")}" stroke-width="1"`)
  + g("translate(52 52)",heart(0,0,.45,"#ff5d8f"))
  + txt(92,92,"500",7,"#7aa7ff")+spark(24,40,.8,"#ffe48a")+spark(96,30,.6,"#fff"),

rocket:()=> glow(60,98,22,"dcGlowP")+shadow(60,110,20)
  + cyl(60,108,15,5,"#c7b5ff")
  + path("M54 96Q60 112 66 96Z","#ffb347")+path("M56.5 96Q60 106 63.5 96Z","#fff3b0",'stroke="none"')
  + path("M48 80L40 96L50 92Z","#ff8aa8")+path("M72 80L80 96L70 92Z","#ff8aa8")
  + path("M60 26C72 36 74 60 70 94H50C46 60 48 36 60 26Z","#fffaf0")
  + path("M60 26C65 30 68 35 69.5 41H50.5C52 35 55 30 60 26Z","#ff8aa8")
  + `<circle cx="60" cy="56" r="7.5" fill="#9fcfff"${S("#b8b8d8",2)}/>`+face(60,57,.42)
  + line("M51 74H69M51 80H69","#ffcad8",1.6)+dot(54,87,1.2,"#c7b5ff")+dot(60,87,1.2,"#c7b5ff")+dot(66,87,1.2,"#c7b5ff")
  + path("M57 94L60 100L63 94Z","#ff8aa8")
  + line("M54 34C53 44 53 54 54 64","#fff",2,'opacity=".9"')
  + star(30,40,4,"#fff38a")+star(92,30,3,"#ffd6e5")+star(94,70,3.4,"#fff38a")+dot(26,70,1.4,"#ffd166")+dot(86,48,1.2,"#c7b5ff"),

monstera:()=> shadow(60,110,26)
  + [["M60 80C48 66 34 64 24 54",-1],["M60 80C66 62 80 52 92 48",1],["M60 80C58 60 56 46 52 32",0],["M60 80C70 70 84 72 96 74",1],["M60 80C50 74 38 78 28 82",-1]].map(([d])=>line(d,"#5fae7a",2)).join("")
  + [[24,52,-30,13],[92,46,20,14],[52,30,-5,15],[96,72,60,11],[28,80,-70,10]].map(([x,y,r,sz])=>g(`translate(${x} ${y}) rotate(${r})`,
      path(`M0 ${sz}C${-sz*1.1} ${sz*.4} ${-sz*1.1} ${-sz*.9} 0 ${-sz}C${sz*1.1} ${-sz*.9} ${sz*1.1} ${sz*.4} 0 ${sz}Z`,"#7fd39a")
    + line(`M0 ${sz}V${-sz*.8}`,"#4f9a68",.8)
    + line(`M${-sz*.95} ${-sz*.1}L${-sz*.35} ${-sz*.25}M${sz*.95} ${-sz*.1}L${sz*.35} ${-sz*.25}M${-sz*.85} ${sz*.4}L${-sz*.3} ${sz*.25}M${sz*.85} ${sz*.4}L${sz*.3} ${sz*.25}`,"#fff",1.6)
    + dot(-sz*.65,-sz*.45,sz*.12,"#fff"))).join("")
  + cyl(60,108,18,24,"#fff4e0",{noTop:1})
  + [0,1,2,3].map(i=>line(`M42 ${88+i*5}H78`,"#e9d3b6",.8)).join("")+[46,52,58,64,70,76].map(x=>line(`M${x} 84V${106-(Math.abs(x-60)>12?2:0)}`,"#e9d3b6",.8)).join("")
  + ell(60,84,18,9,"#ffe7c7")+ell(60,84.5,15,7,"#8a5a44")
  + face(60,96,.85)
  + spark(100,92,.6,"#b8ecd1")+spark(20,36,.7,"#ffe48a"),

rug:()=> { const F=[54,104]; let s=shadow(62,104,44);
  const Q=(a,b,A,B)=>[P(F,a,b),P(F,A,b),P(F,A,B),P(F,a,B)];
  s+=poly(Q(0,0,52,40),"#ffb3c7");
  s+=poly(Q(4,4,48,36),"#fff4e0",'stroke-width=".8"');
  s+=poly(Q(8,8,44,32),"#c7b5ff",'stroke-width=".8"');
  s+=poly(Q(12,12,40,28),"#fff4e0",'stroke-width=".6"');
  const c=P(F,26,20); s+=poly([P(F,26,13),P(F,34,20),P(F,26,27),P(F,18,20)],"#ff8fab",'stroke-width=".8"')+heart(c[0],c[1]+1,.55,"#fff");
  for(let i=6;i<=46;i+=8){ s+=poly([P(F,i,1.2),P(F,i+2,2),P(F,i,2.8),P(F,i-2,2)],"#ffe48a",'stroke-width=".4"'); s+=poly([P(F,i,37.2),P(F,i+2,38),P(F,i,38.8),P(F,i-2,38)],"#ffe48a",'stroke-width=".4"'); }
  for(let j=6;j<=34;j+=7){ const a=P(F,1.8,j); s+=dot(a[0],a[1],1,"#9fcfff"); const b=P(F,50.2,j); s+=dot(b[0],b[1],1,"#9fcfff"); }
  for(let j=3;j<=37;j+=3.4){ const a=P(F,0,j), b=P(F,-3.4,j); s+=line(`M${pt(a)}L${pt(b)}`,"#ff8fab",1.1); }
  for(let i=3;i<=49;i+=3.4){ const a=P(F,i,0), b=P(F,i,-3.4); s+=line(`M${pt(a)}L${pt(b)}`,"#ff8fab",1.1); }
  return s+spark(26,50,.8,"#ffe48a")+spark(98,58,.6,"#c7b5ff"); },

beanbag:()=> shadow(60,110,32)
  + path("M30 100C22 84 30 60 46 54C54 50 70 50 78 56C94 64 98 86 90 102C80 110 40 110 30 100Z","#c7b5ff")
  + path("M46 54C50 66 52 78 50 104M78 56C72 68 70 82 72 106M34 74C46 80 74 80 92 76","none",'stroke="#a08bd6" stroke-width="1" stroke-dasharray="2.4 1.8"')
  + path("M40 70C50 64 70 64 82 70C76 76 46 76 40 70Z",dkn("#c7b5ff",.12),'stroke="none" opacity=".6"')
  + face(60,90,1.1,{happy:1})
  + g("translate(80 66) rotate(15)",star(0,0,10,"#fff38a"))
  + g("translate(38 68) rotate(-12)",`<rect x="-9" y="-6" width="18" height="12" rx="1.4" fill="#9fcfff"${S("#9fcfff")}/><rect x="-8" y="-5" width="7.6" height="10" fill="#fffaf0" stroke="none"/><rect x=".4" y="-5" width="7.6" height="10" fill="#fffaf0" stroke="none"/>`+line("M0-6V6","#7aa7ff",.8))
  + spark(24,50,.8,"#ffe48a")+spark(98,44,.6,"#fff"),

/* ===== epic ===== */
fireplace:()=> { const F=[44,110]; let s=glow(58,80,36)+shadow(60,110,40);
  s+=box(F,50,14,48,"#f09c8c",{right:"#e88b7b",top:"#f7b8a8"});
  let br=""; for(let r=0;r<8;r++){ const y=r*6; br+=line(`M0 ${y}H50`,"#d4766a",.5); for(let x=(r%2?6:0);x<50;x+=12) br+=line(`M${x} ${y}V${y+6}`,"#d4766a",.5); }
  s+=onR(F,48,br+`<path d="M11 48V28C11 16 39 16 39 28V48Z" fill="#4a2530" stroke="#7a3a40" stroke-width="1"/>`
     +`<rect x="13" y="42" width="24" height="3" rx="1.5" fill="#9a6a4a"/><rect x="15" y="39" width="20" height="3" rx="1.5" fill="#b77d55" transform="rotate(-8 25 40)"/>`);
  const fp=P(F,25,0,6); s+=flame(fp[0],fp[1]+1,1.05,{face:{happy:1}});
  s+=box(P(F,-3,-2,48),56,18,5,"#e8b88a",{top:"#f6d3b0"});
  const c1=P(F,6,8,53), c2=P(F,44,8,53), ph=P(F,24,10,53);
  s+=cyl(c1[0],c1[1],2.6,10,"#fffaf0")+flame(c1[0],c1[1]-10,.28,{line:false});
  s+=cyl(c2[0],c2[1],2.6,7,"#fff4e0")+flame(c2[0],c2[1]-7,.28,{line:false});
  s+=g(`translate(${f1(ph[0])} ${f1(ph[1])}) skewY(-30)`,`<rect x="-6" y="-14" width="12" height="14" rx="1" fill="#ffd35a"${S("#ffd35a",1)}/><rect x="-4" y="-12" width="8" height="10" fill="#b5dcff" stroke="none"/>`+heart(0,-7,.35,"#ff8fab"));
  const st=P(F,40,-2,46); s+=g(`translate(${f1(st[0])} ${f1(st[1])})`,path("M-3 0V12C-3 16 0 17 4 16L7 15C9 14 8 11 6 11L3 11V0Z","#ff6b81")+`<rect x="-4" y="-1" width="8" height="4" rx="1" fill="#fffaf0"/>`+dot(1,8,.8,"#fff"));
  const st2=P(F,14,-2,46); s+=g(`translate(${f1(st2[0])} ${f1(st2[1])})`,path("M-3 0V12C-3 16 0 17 4 16L7 15C9 14 8 11 6 11L3 11V0Z","#7fd39a")+`<rect x="-4" y="-1" width="8" height="4" rx="1" fill="#fffaf0"/>`+star(1,8,1.6,"#fff"));
  return s+spark(100,30,.8,"#ffe48a"); },

bed:()=> { const F=[68,108]; let s=shadow(60,108,44);
  s+=box(P(F,0,48,0),36,4,34,"#e8b88a",{right:"#e3b083"});
  s+=onR(P(F,0,48,0),34,heart(18,13,1.3,"#ffb3c7")+dot(6,6,1.2,"#ffd35a")+dot(30,6,1.2,"#ffd35a"));
  s+=box(F,36,48,10,"#e3b083");
  s+=box(P(F,1,1,10),34,46,6,"#fffaf0",{right:"#f6efe6"});
  const p1=P(F,9,40,17), p2=P(F,27,40,17);
  s+=ell(p2[0],p2[1]-2,10,5.5,"#c8f4e2")+ell(p1[0],p1[1]-2,10,5.5,"#ffe7f0");
  s+=box(P(F,-1,-1,13),38,30,4,"#ffb3c7",{top:"#ffc7d6",left:"#ff9fb8"});
  s+=poly([P(F,-1,-1,13),P(F,-1,29,13),P(F,-1,29,3),P(F,-1,-1,3)],"#ff9fb8");
  s+=onT(P(F,-1,-1,0),17,[[6,6],[18,6],[30,6],[12,15],[24,15],[6,24],[18,24],[30,24]].map(([u,v])=>heart(u,v,.45,"#fff")).join("")+`<rect x="0" y="27" width="38" height="3" fill="#fff4e0" stroke="none"/>`);
  s+=onL(P(F,-1,-1,3),30,14,[5,13,21].map(u=>heart(u,7,.45,"#fff")).join(""));
  const pl=P(F,20,18,18); s+=g(`translate(${f1(pl[0])} ${f1(pl[1])})`,ell(0,0,6,5,"#d9a273")+dot(-4,-4.5,2.2,"#d9a273",`stroke="${ol("#d9a273")}" stroke-width="1"`)+dot(4,-4.5,2.2,"#d9a273",`stroke="${ol("#d9a273")}" stroke-width="1"`)+ell(0,-.5,6,5,"#e0ad80")+dot(-2,-1.4,.9,"#3b2440")+dot(2,-1.4,.9,"#3b2440")+ell(0,1,1.4,.9,"#3b2440"));
  return s+txt(30,40,"z",8,"#a08bd6")+txt(24,30,"z",6,"#a08bd6")+spark(100,40,.7,"#ffe48a")+star(96,62,3,"#fff38a"); },

telescope:()=> shadow(60,110,30)
  + line("M58 74L40 108M62 74L80 108M60 74V106","#9a6a4a",2.6)
  + ell(60,73,4,2,"#c59a6a")
  + g("translate(58 66) rotate(-32)",
      `<rect x="-26" y="-6" width="52" height="12" rx="3" fill="#9fcfff"${S("#9fcfff")}/>`
    + `<rect x="-26" y="-6" width="52" height="4" rx="2" fill="#fff" opacity=".35"/>`
    + `<rect x="-10" y="-7" width="4" height="14" rx="1" fill="#ffd35a"${S("#ffd35a",1)}/><rect x="12" y="-7" width="4" height="14" rx="1" fill="#ffd35a"${S("#ffd35a",1)}/>`
    + ell(26,0,3.4,8.4,"#c7b5ff")+ell(26.6,0,1.6,5.8,"#eaf6ff",'stroke-width=".6"')
    + `<rect x="-34" y="-3.4" width="9" height="6.8" rx="1.5" fill="#c7b5ff"${S("#c7b5ff",1)}/>`
    + star(0,0,3,"#fff38a"))
  + path("M88 22A10 10 0 1 0 96 38A8 8 0 0 1 88 22Z","#fff38a")
  + star(26,30,4,"#fff38a")+star(102,60,3,"#ffd6e5")+star(40,22,2.6,"#c7b5ff")+dot(76,18,1.4,"#ffd166")+dot(22,56,1.2,"#c7b5ff")
  + line("M84 26L98 14","#fff",1,'stroke-dasharray="2 2" opacity=".0"'),

eggchair:()=> shadow(60,112,32)
  + ell(42,110,14,4.5,"#c98b5e")
  + path("M40 108C38 60 46 22 66 16C82 12 92 18 94 30","none",`stroke="${ol("#e3b083")}" stroke-width="6"`)
  + path("M40 108C38 60 46 22 66 16C82 12 92 18 94 30","none",'stroke="#e3b083" stroke-width="3.6"')
  + line("M94 30V44","#b0a090",1.4,'stroke-dasharray="1.6 1"')
  + path("M70 46C86 42 100 56 100 74C100 94 88 104 74 104C60 104 50 92 52 74C53 58 58 48 70 46Z","#f2cf9d")
  + `<path d="M70 46C86 42 100 56 100 74C100 94 88 104 74 104C60 104 50 92 52 74C53 58 58 48 70 46Z" fill="url(#dcWick)" stroke="none"/>`
  + path("M72 58C84 56 92 66 92 78C92 90 84 96 76 96C66 96 60 88 61 78C62 68 64 60 72 58Z","#b77d55")
  + path("M62 88C64 80 70 78 76 78C84 78 92 82 92 88C90 94 84 96 76 96C70 96 64 94 62 88Z","#ffb3c7")
  + ell(78,74,7,6,"#c8f4e2")+heart(78,74,.6,"#fff")
  + ell(70,46,6,3,"#e3b083")
  + spark(22,40,.8,"#ffe48a")+heart(30,80,.5),

record:()=> { const F=[48,110]; let s=shadow(60,110,40);
  s+=box(P(F,3,3,0),3,3,8,"#9a6a4a")+box(P(F,40,3,0),3,3,8,"#9a6a4a");
  s+=box(P(F,0,0,8),46,22,26,"#ffb3c7",{right:"#ff9fb8"});
  s+=onR(P(F,0,0,8),26,`<rect x="2" y="2" width="20" height="22" rx="1.5" fill="#ffc7d6" stroke="#d9577f" stroke-width=".6"/><rect x="24" y="2" width="20" height="22" rx="1.5" fill="#ffc7d6" stroke="#d9577f" stroke-width=".6"/>`
    +[6,10,14,18].map(y=>`<path d="M5 ${y}H19M27 ${y}H41" stroke="#ff9fb8" stroke-width="1.2"/>`).join("")+`<circle cx="20" cy="13" r="1.2" fill="#ffd35a"/><circle cx="26" cy="13" r="1.2" fill="#ffd35a"/>`);
  s+=box(P(F,2,2,34),42,18,3,"#fffaf0",{right:"#f2e9de"});
  s+=onT(P(F,2,2,0),37,`<circle cx="18" cy="9" r="8.5" fill="#3b2440"/><circle cx="18" cy="9" r="6.5" fill="none" stroke="#6b4d6a" stroke-width=".5"/><circle cx="18" cy="9" r="4.6" fill="none" stroke="#6b4d6a" stroke-width=".5"/><circle cx="18" cy="9" r="2.6" fill="#ff8fab"/><circle cx="18" cy="9" r=".6" fill="#fff"/>`
    +`<path d="M36 3L32 6L24 9" stroke="#b0a0c0" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="36" cy="3" r="1.8" fill="#cfd5e6"/>`+`<circle cx="37" cy="14" r="1.4" fill="#ffd35a"/>`);
  s+=g("translate(86 34)",line("M0 0V12","#c7b5ff",1.6)+ell(-2.4,12,3,2.2,"#c7b5ff")+line("M0 0L5 3","#c7b5ff",1.6));
  s+=g("translate(74 22)",line("M0 0V10M8-2V8M0 0L8-2","#ff8fab",1.6)+ell(-2.2,10,2.6,2,"#ff8fab")+ell(5.8,8,2.6,2,"#ff8fab"));
  s+=g("translate(26 48) rotate(-12)",`<rect x="-8" y="-8" width="16" height="16" rx="1" fill="#9fcfff"${S("#9fcfff",1)}/><circle r="5.6" fill="#3b2440"/><circle r="2" fill="#ffe48a"/>`);
  return s+spark(100,58,.7,"#ffe48a"); },

teepee:()=> { const A=[60,20], L=[28,98], Fr=[54,110], Rr=[92,96]; let s=shadow(60,108,40);
  const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  s+=line("M60 20L52 8M60 20L66 7M60 20L60 6","#c98b5e",2.2);
  s+=poly([A,L,Fr],"#fff4e0"); s+=poly([A,Fr,Rr],"#ffe7c7");
  [[.32,.42,"#ffb3c7"],[.56,.66,"#9fcfff"],[.8,.9,"#c7b5ff"]].forEach(([t0,t1,c])=>{ s+=poly([lerp(A,L,t0),lerp(A,L,t1),lerp(A,Fr,t1),lerp(A,Fr,t0)],c,'stroke-width=".6"'); s+=poly([lerp(A,Fr,t0),lerp(A,Fr,t1),lerp(A,Rr,t1),lerp(A,Rr,t0)],dkn(c,.08),'stroke-width=".6"'); });
  const o1=lerp(A,Fr,.42), o2=lerp(Fr,Rr,.15), o3=lerp(Fr,Rr,.62);
  s+=poly([lerp(A,Fr,.4),o2,o3],"#4a2530");
  s+=path(`M${pt(lerp(A,Fr,.4))}Q${f1(o2[0]-2)} ${f1(o2[1]-14)} ${pt(lerp(Fr,Rr,.1))}L${pt(o2)}Z`,"#ffcad8");
  s+=ell(o3[0]-6,o3[1]-6,6,4,"#c8f4e2")+heart(o3[0]-6,o3[1]-6,.45,"#fff");
  s+=line(`M${pt(lerp(A,L,.3))}Q48 56 ${pt(lerp(A,Rr,.3))}`,"#8a6a80",.8);
  [[.0,"#ffe48a"],[.25,"#ff8fab"],[.5,"#9fcfff"],[.75,"#b8ecd1"],[1,"#ffe48a"]].forEach(([t,c])=>{ const p0=lerp(A,L,.3), p1=lerp(A,Rr,.3), x=(1-t)*(1-t)*p0[0]+2*(1-t)*t*48+t*t*p1[0], y=(1-t)*(1-t)*p0[1]+2*(1-t)*t*56+t*t*p1[1]; s+=dot(x,y+2,2,c,`stroke="${ol(c)}" stroke-width=".6"`); });
  s+=line("M60 7V-1","#9a6a4a",1)+path("M60 -1L72 2L60 5Z","#ff8fab");
  return s+spark(22,44,.8,"#ffe48a")+star(100,40,3.4,"#fff38a"); },

dragon:()=> shadow(60,110,30)
  + path("M80 100C96 100 100 88 94 80C90 86 86 90 78 90","#9ee6c0")+heart(95,78,.7,"#ff8fab")
  + path("M36 60L24 46L30 66Z","#c8f4e2")+path("M84 60L96 46L90 66Z","#c8f4e2")
  + ell(60,88,24,20,"#9ee6c0")
  + path("M48 74C52 70 68 70 72 74C74 84 72 98 60 104C48 98 46 84 48 74Z","#fff4c2",'stroke-width="1"')
  + line("M50 82H70M49 89H71M51 96H69","#e9d39a",.8)
  + ell(44,104,7,4.6,"#8fdcb6")+ell(76,104,7,4.6,"#8fdcb6")
  + ell(40,84,4.6,7,"#8fdcb6",'transform="rotate(30 40 84)"')+ell(80,84,4.6,7,"#8fdcb6",'transform="rotate(-30 80 84)"')
  + path("M46 32L42 20L52 28Z","#fff38a")+path("M74 32L78 20L68 28Z","#fff38a")
  + path("M60 30L64 22L68 31Z","#ffb3c7")+path("M54 31L56 24L61 30Z","#ffb3c7")
  + `<circle cx="60" cy="52" r="22" fill="#a9ecc8"${S("#a9ecc8")}/>`
  + ell(60,60,9,6,"#c8f4e2")+dot(57,59,1,"#5fae7a")+dot(63,59,1,"#5fae7a")
  + face(60,50,1.05)
  + g("translate(80 58)",dot(0,0,2.4,"#ffb347")+dot(5,-2,3,"#ffd166")+dot(10,-5,2.2,"#fff3b0"))
  + spark(24,30,.8,"#ffe48a")+spark(100,70,.6,"#b8ecd1"),

balloon:()=> shadow(60,110,22)
  + cyl(60,108,14,5,"#c98b5e")+line("M60 103V94","#b0a090",1.6)
  + box([60,94],12,12,9,"#d9a273")+onR([60,94],9,line("M0 3H12M0 6H12","#b77d55",.6))
  + line("M50 84L42 58M70 84L78 58M57 82L54 62M63 82L66 62","#9a8a7a",.8)
  + path("M60 8C82 8 92 26 88 44C85 56 74 62 68 66H52C46 62 35 56 32 44C28 26 38 8 60 8Z","#ffb3c7")
  + path("M60 8C70 8 74 26 72 44C71 56 68 62 66 66H54C52 62 49 56 48 44C46 26 50 8 60 8Z","#fff4e0",'stroke-width="1"')
  + path("M60 8C64 8 65 26 64 44C63.5 56 62 62 61.5 66H58.5C58 62 56.5 56 56 44C55 26 56 8 60 8Z","#9fcfff",'stroke-width=".8"')
  + path("M60 8C78 9 86 26 82 44C80 54 72 60 68 66","none",'stroke="#ff8fab" stroke-width="1"')+path("M60 8C42 9 34 26 38 44C40 54 48 60 52 66","none",'stroke="#ff8fab" stroke-width="1"')
  + path("M33 40Q60 50 87 40","none",'stroke="#ffe48a" stroke-width="3"')
  + face(60,40,.75,{happy:1})
  + line("M42 22C44 16 50 12 56 11","#fff",2,'opacity=".7"')
  + g("translate(20 70)",path("M0 6C-1 0 6-2 8 2C10-3 18-1 17 5C21 6 20 11 16 11H2C-2 11-3 7 0 6Z","#ffffff"))
  + g("translate(88 84)",path("M0 6C-1 0 6-2 8 2C10-3 18-1 17 5C21 6 20 11 16 11H2C-2 11-3 7 0 6Z","#ffffff"))
  + spark(98,28,.7,"#ffe48a"),

/* ===== legendary ===== */
chandelier:()=> glow(60,62,48)
  + line("M60 4V24","#e2a93b",2)+[8,13,18].map(y=>ell(60,y,2,2.6,"#ffd35a",'stroke-width=".8"')).join("")
  + ell(60,30,8,4,"#ffd35a")
  + path("M60 30C56 46 56 56 60 66C64 56 64 46 60 30Z","#ffd35a")
  + [[-1,"M60 60C48 66 36 62 30 52"],[1,"M60 60C72 66 84 62 90 52"],[-1,"M60 62C52 70 44 70 40 64"],[1,"M60 62C68 70 76 70 80 64"]].map(([,d])=>path(d,"none",`stroke="${ol("#ffd35a")}" stroke-width="4.6"`)+path(d,"none",'stroke="#ffd35a" stroke-width="2.6"')).join("")
  + [[30,52],[90,52],[40,64],[80,64],[60,66]].map(([x,y])=>ell(x,y,5,2.4,"#ffe48a")+cyl(x,y-1,2.2,8,"#fffaf0")+flame(x,y-9,.3,{line:false})).join("")
  + [[34,58,9],[46,70,11],[60,72,13],[74,70,11],[86,58,9],[52,76,7],[68,76,7]].map(([x,y,h])=>line(`M${x} ${y}V${y+h-5}`,"#e8d8ff",.6)+path(`M${x} ${y+h-6}L${x+2.6} ${y+h-1}L${x} ${y+h+3}L${x-2.6} ${y+h-1}Z`,"#dff4ff",'stroke-width=".7"')+dot(x-.8,y+h-2,.6,"#fff")).join("")
  + dot(60,86,3,"#ffcad8",`stroke="${ol("#ffcad8")}" stroke-width=".8"`)+line("M60 72V83","#e8d8ff",.6)
  + spark(18,30,1,"#ffe48a")+spark(102,34,.8,"#fff")+spark(100,92,.7,"#c7b5ff")+spark(20,88,.6,"#ffe48a"),

statue:()=> `<g opacity=".55">${[...Array(12)].map((_,i)=>`<path d="M60 58L${f1(60+60*Math.cos(i*Math.PI/6))} ${f1(58+60*Math.sin(i*Math.PI/6))}L${f1(60+60*Math.cos(i*Math.PI/6+.18))} ${f1(58+60*Math.sin(i*Math.PI/6+.18))}Z" fill="#fff3b0"/>`).join("")}</g>`
  + glow(60,56,44)+shadow(60,112,30)
  + box([60,112],26,26,12,"#f3eef8",{right:"#e2d8ee",top:"#fffaff"})
  + onR([60,112],12,`<rect x="4" y="3" width="18" height="6" rx="1" fill="#ffd35a" stroke="#b8860b" stroke-width=".5"/>`+txt(13,8,"400h",4.6,"#8a5a00"))
  + box(P([60,112],5,5,12),16,16,6,"#ffd35a",{right:"#f2c040",top:"#ffe48a"})
  + line("M60 88V76","#e2a93b",4)
  + path("M42 34H78V46C78 62 70 72 60 72C50 72 42 62 42 46Z","#ffd35a")
  + path("M42 38C28 38 30 58 46 58M78 38C92 38 90 58 74 58","none",`stroke="${ol("#ffd35a")}" stroke-width="6"`)
  + path("M42 38C28 38 30 58 46 58M78 38C92 38 90 58 74 58","none",'stroke="#ffd35a" stroke-width="3.4"')
  + ell(60,34,18,4.6,"#ffe48a")
  + line("M47 40C47 52 50 62 55 67","#fff",2.6,'opacity=".7"')
  + [-1,1].map(sd=>[0,1,2,3].map(i=>ell(60+sd*(10+i*1.2),66-i*7,2.4,4.6,"#9ee6a8",`transform="rotate(${sd*(30+i*8)} ${f1(60+sd*(10+i*1.2))} ${66-i*7})" stroke-width=".6"`)).join("")).join("")
  + flame(60,32,1.15,{face:{happy:1}})
  + spark(18,30,1.1,"#ffe48a")+spark(104,40,.8,"#fff")+spark(98,92,.7,"#ffe48a")+spark(22,84,.6,"#fff"),

orb:()=> glow(60,56,46,"dcGlowP")+shadow(60,110,26)
  + cyl(60,108,20,8,"#9a6a4a")
  + path("M44 96C42 88 46 82 52 80M76 96C78 88 74 82 68 80M60 98V86","none",`stroke="${ol("#ffd35a")}" stroke-width="6"`)
  + path("M44 96C42 88 46 82 52 80M76 96C78 88 74 82 68 80M60 98V86","none",'stroke="#ffd35a" stroke-width="3.4"')
  + `<circle cx="60" cy="56" r="28" fill="url(#dcOrb)"${S("#9f86ff")}/>`
  + path("M44 60C44 46 60 40 70 48C78 54 72 66 62 64C54 62 56 54 62 54","none",'stroke="#fff" stroke-width="2" opacity=".75" stroke-linecap="round"')
  + path("M40 48C48 38 64 34 76 42","none",'stroke="#ffd6f5" stroke-width="1.2" opacity=".6"')
  + star(50,46,2.4,"#fff")+star(72,66,2,"#fff38a")+dot(66,42,1,"#fff")+dot(46,66,1.1,"#fff")+dot(76,54,.8,"#fff")+dot(56,70,.8,"#fff38a")+dot(58,56,1.6,"#fff")
  + path("M42 40C46 34 52 31 58 30","none",'stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"')
  + spark(22,30,1.1,"#ffd6f5")+spark(100,34,.9,"#fff")+spark(98,86,.7,"#c7b5ff")+spark(20,80,.7,"#fff38a")+spark(86,14,.5,"#fff"),

phoenix:()=> glow(60,52,46)+shadow(60,112,24)
  + cyl(60,110,14,5,"#9a6a4a")+line("M60 105V78","#e2a93b",3)
  + line("M40 78H80","#e2a93b",3.4)+dot(40,78,2.4,"#ffd35a")+dot(80,78,2.4,"#ffd35a")
  + path("M56 70C50 86 44 98 38 106C46 100 52 92 56 84C54 96 52 104 50 112C56 104 60 94 61 84C64 96 68 104 72 110C70 98 66 88 64 72Z","#ff7a45")
  + path("M58 74C55 86 52 96 50 104M62 74C63 86 66 96 70 104","none",'stroke="#ffd166" stroke-width="1.6"')
  + path("M50 52C34 44 22 30 20 14C30 24 38 26 44 26C38 20 36 12 38 4C44 16 52 22 58 30C58 40 56 46 50 52Z","#ff9e57")
  + path("M70 52C86 44 98 30 100 14C90 24 82 26 76 26C82 20 84 12 82 4C76 16 68 22 62 30C62 40 64 46 70 52Z","#ff9e57")
  + path("M48 46C38 40 30 32 28 22M72 46C82 40 90 32 92 22","none",'stroke="#ffd166" stroke-width="2"')
  + ell(60,62,12,14,"#ff8a5c")+ell(60,66,7,8,"#ffd6a5",'stroke-width=".8"')
  + `<circle cx="60" cy="44" r="10" fill="#ff9e57"${S("#ff9e57")}/>`
  + path("M56 34C54 28 56 22 60 18C60 24 62 28 64 34Z","#ffd166")+path("M60 34C60 26 64 22 68 20C66 26 66 30 64 35Z","#ff7a45")
  + path("M60 47L66 49L60 51Z","#ffd35a")
  + face(60,45,.62,{happy:1})
  + spark(18,60,.9,"#ffe48a")+spark(102,64,.8,"#fff")+spark(30,96,.6,"#ffb347"),

rainbow:()=> glow(60,64,48,"dcGlowP")
  + ["#ff8a8a","#ffb86b","#ffe36b","#8fe0a6","#8fc8ff","#c3a6ff"].map((c,i)=>{ const r=44-i*5.2; return path(`M${f1(60-r)} 86A${f1(r)} ${f1(r)} 0 0 1 ${f1(60+r)} 86`,"none",`stroke="${ol(c)}" stroke-width="6.4"`)+path(`M${f1(60-r)} 86A${f1(r)} ${f1(r)} 0 0 1 ${f1(60+r)} 86`,"none",`stroke="${c}" stroke-width="4.6"`); }).join("")
  + [[22,92],[98,92]].map(([x,y],i)=>g(`translate(${x} ${y})`,path("M-16 8C-20 8-21 2-16 0C-17-6-10-9-6-5C-4-11 6-11 7-4C12-6 17-2 15 3C20 4 19 9 15 9Z","#ffffff")+face(0,1.4,.55,i?{happy:1}:{}))).join("")
  + star(60,28,5,"#fff38a")+star(30,40,3,"#ffd6e5")+star(92,38,3.4,"#fff38a")
  + spark(46,56,.7,"#fff")+spark(78,52,.6,"#fff")+spark(60,100,.8,"#ffd6f5")+dot(20,60,1.4,"#c7b5ff")+dot(102,70,1.4,"#ffd166")
};

/* badge -> house item. Build order: the stickers you earn first are the basics (bed, desk, wardrobe),
   rare ones decorate, epic and legendary are the showpieces. [item art, name, what Agni squeals] */
const MAP={
  fc1:["bed","Cosy bed","Mera pehla bistar! Ab ghar ghar jaisa lagta hai. Full clear ki neend sabse meethi hoti hai."],
  qs50:["desk","Study desk","Desk aa gayi! Ab yahin baith ke sawaal todenge, roz 50."],
  half:["wardrobe","Pink wardrobe","Almirah! Ab mere kapde zameen pe nahi rahenge. Aadha din by 3 baje, ekdum organised."],
  dare1:["armchair","Dare armchair","Aaram kursi! Dare jeetne waale ko baithne ki jagah toh milni chahiye."],
  flame:["floorlamp","Flame-day lamp","Lamp jal gaya! Har 12 ghante ka din is ghar mein roshni laata hai."],
  qday:["bookshelf","Century bookshelf","Poori bookshelf! 100 sawaal ek din mein, ab library bhi apni hai."],
  dawn:["alarm","Sunrise alarm","Alarm ghadi! Subah jaldi uthne waale hi toh duniya jeet-te hain."],
  deep:["fishbowl","Deep-focus fishbowl","Machhli ghar! Yeh bina distraction ke tairti hai, bilkul tere deep focus jaise."],
  list:["clipboard","Ta-da clipboard","Checklist! Tick tick tick, kitna satisfying hai na? Aur bana."],
  x14:["backpack","Extra-mile backpack","Bag pack! 14 ghante waala safar. Tu taiyaar hai, bas chalte rehna hai."],
  early:["moonlamp","Sleepy moon lamp","Chaand ka lamp! Kaam jaldi khatam, ab chain ki neend. Smart!"],
  sun:["mug","Sunday cocoa","Sunday wala mug! Chhutti ke din bhi padhai? Cookie toh banta hai."],
  back:["teddy","Brave bear","Band-aid waala teddy! Gira, uthaa, wapas aaya. Asli hero yahi hai."],
  pb:["trophy","Personal-best cup","Trophy! Apna hi record toda tune. Kal isse bhi aage."],
  first:["lantern","First-flame lantern","Pehla lantern! Pehla 12 ghante ka din. Yeh roshni kabhi mat bujhne dena."],
  s3:["pencils","Hat-trick pencil cup","Pencils ka ghar! Teen din lagatar, ab har pencil kaam aayegi."],
  s7:["books","Book stack buddy","Kitaabon ka dher! Poora hafta bina break. Inki smile dekh."],
  f10:["monstera","Big monstera","Monstera! Das flame days. Jaise yeh badha, waise tu bhi."],
  h100:["gclock","Century clock","Badi ghadi! 100 ghante. Iski har tik-tok tera kamaaya hua time hai."],
  q100:["easel","Whiteboard easel","Whiteboard! 100 sawaal, aur abhi aur jagah baaki hai likhne ko."],
  q500:["globe","Globetrotter globe","Globe! 500 sawaal, ab duniya ghoomne ki taiyaari."],
  m1:["rocket","Mission rocket lamp","Rocket! Pehla mission complete. Ab seedha upar."],
  rise:["succulent","Growing succulent","Chhota paudha! Score lagatar badh raha hai, bilkul isi ki tarah."],
  fc5:["rug","Cosy heart rug","Gol-mol rug! Paanch poore din. Ab ghar mein garmahat hai."],
  lv5:["beanbag","Squishy bean bag","Bean bag! Level 5. Baith, saans le, phir chal."],
  s14:["fireplace","Warm fireplace","Fireplace! Do hafte ki aag. Yeh ghar ab sach mein garam hai."],
  f25:["sofa","Cloud sofa","Sofa! 25 flame days. Ab guests bhi aa sakte hain."],
  h250:["telescope","Star telescope","Telescope! 250 ghante. Ab sitaare door nahi lagte."],
  s21:["eggchair","Hanging egg chair","Jhoola kursi! 21 din ki aadat ban gayi. Ab bas jhoolte jhoolte jeet."],
  q1000:["record","Groove record player","Record player! 1000 sawaal. Is khushi pe gaana toh bajega."],
  fc15:["teepee","Blanket fort","Kambal wala kila! 15 poore din. Is kile ko koi nahi tod sakta."],
  dare7:["dragon","Dare dragon","Dragon! Saat dare jeete. Ab tu bhi dragon hai."],
  m3:["balloon","Hot-air balloon","Hot-air balloon! Teen mission. Ab ude chalo."],
  s30:["chandelier","Crystal chandelier","Jhoomar! 30 din lagatar. Mera ghar ab mahal hai."],
  h400:["statue","Golden Agni statue","Sone ka main?! 400 ghante. Tu legend hai, sach mein."],
  q2500:["orb","Magic crystal orb","Jaadu ka gola! 2500 sawaal. Isme tera future chamak raha hai."],
  lv10:["phoenix","Phoenix perch","Phoenix! Level 10. Aag se paida hua, bilkul hum dono jaise."],
  lv15:["rainbow","Rainbow arch","Indradhanush! Mission Ready. Ab koi exam tujhe nahi rok sakta."]
};
const items={};
for(const id in MAP) items[id]={key:MAP[id][0], name:MAP[id][1], thx:MAP[id][2], art:ART[MAP[id][0]]};
const cache={};
/* upgrade levels for repeat stickers: 1 plain, 2 sparkles, 3 pink glow, 4 gold rosette, 5 golden aura, 6 rainbow + crown */
function upg(lv,house){ let back="", front="";
  if(house){
    if(lv>=3) back+=`<circle cx="60" cy="70" r="40" fill="url(#${lv>=5?"dcGlowY":"dcGlowP"})"/>`;
    if(lv>=2) front+=g("translate(101 96) scale(.85)",`<circle r="8" fill="${lv>=4?"#ffd35a":"#ffffff"}"${lv>=6?' stroke="url(#dcRain)" stroke-width="2.6"':S(lv>=4?"#ffd35a":"#ffb3c7")}/>`+txt(0,2.9,String(lv),8.5,lv>=4?"#b8650b":"#e0527a"));
    return [back,front]; }
  if(lv>=6) back+=`<circle cx="60" cy="62" r="54" fill="none" stroke="url(#dcRain)" stroke-width="5" opacity=".75"/>`;
  if(lv>=5) back+=`<circle cx="60" cy="64" r="56" fill="url(#dcGlowY)"/>`;
  if(lv>=3) back+=`<circle cx="60" cy="66" r="48" fill="url(#dcGlowP)"/>`;
  if(lv>=2) front+=spark(14,30,.95,"#ffe48a")+spark(106,22,.75,"#fff");
  if(lv>=3) front+=spark(108,100,.65,"#ffd6f5")+spark(10,90,.55,"#fff");
  if(lv>=4) front+=g("translate(101 92)",path("M-5 4L-8 14L-2 11L0 16L3 5Z","#ff8fab")+path("M5 4L8 14L2 11L0 16L-3 5Z","#ff5d8f")+`<circle r="8" fill="#ffd35a"${S("#ffd35a")}/>`+`<circle r="5.4" fill="none" stroke="#fff3b0" stroke-width="1" stroke-dasharray="1.6 1.2"/>`+txt(0,2.9,String(lv),8,"#b8650b"));
  if(lv>=5) front+=spark(60,8,.7,"#ffe48a")+spark(24,110,.6,"#ffe48a");
  if(lv>=6) front+=g("translate(20 18) rotate(-18)",path("M-10 5L-11-6L-5-1L0-9L5-1L11-6L10 5Z","#ffd35a")+dot(0,-9,1.6,"#ff8fab")+dot(-11,-6,1.3,"#9fcfff")+dot(11,-6,1.3,"#b8ecd1"));
  return [back,front]; }
function svg(id,cls,lv,house){ const it=items[id]; if(!it) return ""; lv=Math.max(1,Math.min(6,lv||1));
  const k=id+"/"+lv+(house?"h":""); if(!cache[k]){ const [b,f]=upg(lv,house); cache[k]=b+`<g filter="url(#dcCut)">${it.art()}${f}</g>`; }
  return `<svg class="${cls||"dc"}" viewBox="0 0 120 120" aria-hidden="true">${cache[k]}</svg>`; }

/* every item's spot in the house, in room pixels (800x560), anchor = bottom centre of the sticker.
   [x, y, scale, flip, sitsOn, fallbackX, fallbackY, depth]  sitsOn = another badge whose furniture it stands on */
const SLOTS={
  fc1:[262,318,1.75], qs50:[384,252,1.4], half:[438,206,1.32,1], dare1:[338,330,1.05], flame:[166,298,1.05], qday:[318,236,1.25],
  dawn:[214,268,.55,0,"fc1",208,300], early:[180,288,.55,0,"fc1",150,322], back:[268,262,.55,0,"fc1",290,350],
  sun:[406,194,.42,0,"qs50",420,290], s3:[364,196,.45,0,"qs50",440,292], s7:[426,206,.45,0,"qs50",452,300],
  deep:[566,290,.5,1,"q1000",590,368], list:[242,158,.5,0,0,0,0,20], x14:[660,334,.75,1], pb:[324,130,.48,0,"qday",300,300], rise:[304,128,.45,0,"qday",276,300],
  first:[498,172,.5,1,"s14",470,300], m1:[432,300,.72], f10:[484,226,1.05], h100:[578,276,1.05,1], q100:[462,268,1.0,1], q500:[396,286,.85],
  fc5:[402,378,1.75,0,0,0,0,300], lv5:[440,372,.95], s14:[524,256,1.3,1], f25:[296,420,1.35], h250:[188,368,1.0], s21:[606,388,1.25,1],
  q1000:[564,336,1.05,1], fc15:[232,398,1.15], dare7:[386,346,.65,0,"fc5",386,346], m3:[446,92,.55,1,"half",470,330],
  s30:[412,206,1.0,0,0,0,0,560], h400:[506,446,1.05], q2500:[540,190,.48,1,"s14",520,318], lv10:[360,462,1.0], lv15:[659,198,.6,1,0,0,0,25]
};
const zOf=y=>Math.round(y/5.6*10);
// where an item goes, given which badge ids are already in the house
const K=.8;   // overall furniture scale
function spot(id,inHouse){ const q=SLOTS[id]; if(!q) return null;
  let [x,y,sc,f,on,fx,fy,z]=q; sc*=K;
  if(on && !inHouse.has(on)){ x=fx; y=fy; return {x:x/8,y:y/5.6,s:sc,f:f?1:0,z:zOf(y)}; }
  if(on){ const h=SLOTS[on]; x=h[0]+(x-h[0])*K; y=h[1]+(y-h[1])*K; z=zOf(h[1])+1; } else if(z===undefined) z=zOf(y);
  return {x:x/8, y:y/5.6, s:sc, f:f?1:0, z}; }

/* ---------- shared defs (filter, gradients) ---------- */
const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<filter id="dcCut" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
 <feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="d"/>
 <feGaussianBlur in="d" stdDeviation="1.6" result="b"/><feOffset in="b" dy="2" result="bo"/>
 <feFlood flood-color="#7a3d73" flood-opacity=".28"/><feComposite in2="bo" operator="in" result="sh"/>
 <feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="w"/>
 <feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<linearGradient id="dcCyl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".18" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3b2440" stop-opacity=".16"/></linearGradient>
<radialGradient id="dcGlowY"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset=".5" stop-color="#ffe48a" stop-opacity=".35"/><stop offset="1" stop-color="#ffe48a" stop-opacity="0"/></radialGradient>
<radialGradient id="dcGlowP"><stop offset="0" stop-color="#f3e6ff" stop-opacity=".95"/><stop offset=".5" stop-color="#d6c6ff" stop-opacity=".4"/><stop offset="1" stop-color="#d6c6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="dcOrb" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#ffd6f5"/><stop offset=".35" stop-color="#b79cff"/><stop offset=".75" stop-color="#6a5ae0"/><stop offset="1" stop-color="#3b2a8a"/></radialGradient>
<pattern id="dcWick" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="none"/><path d="M0 3H6M3 0V6" stroke="#d9a273" stroke-width="1.1"/></pattern>
<linearGradient id="dcRain" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".25" stop-color="#ffe36b"/><stop offset=".5" stop-color="#8fe0a6"/><stop offset=".75" stop-color="#8fc8ff"/><stop offset="1" stop-color="#c3a6ff"/></linearGradient>
<pattern id="hsDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2" fill="#fff" opacity=".55"/><circle cx="16" cy="16" r="1.4" fill="#fff" opacity=".45"/></pattern>
<pattern id="hsStars" width="34" height="30" patternUnits="userSpaceOnUse"><path d="M8 4l1.3 3 3.2.3-2.4 2.1.8 3.1L8 10.9 5.1 12.5l.8-3.1L3.5 7.3l3.2-.3z" fill="#fff" opacity=".5"/><circle cx="25" cy="20" r="1.6" fill="#fff" opacity=".45"/></pattern>
<pattern id="hsPlank" width="1" height="1"><rect width="1" height="1" fill="none"/></pattern>
</defs></svg>`;
function mountDefs(){ if(!document.getElementById("dcCut")) document.body.insertAdjacentHTML("afterbegin",DEFS); }

/* ---------- Agni figurine (base centre at 0,0, about 70 tall) ---------- */
function agni(mood){
  const eyes = mood==="sleepy" ? line("M-9-30q3 2 6 0M3-30q3 2 6 0","#3b2440",1.6)
    : mood==="party"||mood==="squeal" ? line("M-9-29q3-4 6 0M3-29q3-4 6 0","#3b2440",1.8)
    : `<ellipse cx="-6" cy="-30" rx="2.4" ry="3.2" fill="#3b2440"/><ellipse cx="6" cy="-30" rx="2.4" ry="3.2" fill="#3b2440"/>`+dot(-5.2,-31.3,1,"#fff")+dot(6.8,-31.3,1,"#fff");
  const mouth = mood==="squeal" ? ell(0,-22.5,3.2,3.6,"#c2456a")+ell(0,-21.3,1.8,1.4,"#ff8fab",'stroke="none"')
    : mood==="sleepy" ? ell(0,-23,1.6,1.4,"#c2456a")
    : path("M-3.5-24.5Q0-19.5 3.5-24.5Z","#c2456a");
  return `<g class="ag-body">`
   + ell(-7,-1.5,6,3.2,"#ff8a3d")+ell(7,-1.5,6,3.2,"#ff8a3d")
   + `<path d="M0-66C6-54 22-46 22-27A22 20 0 0 1-22-27C-22-38-15-44-10-51C-9-43-6-39-2-37C-5-48-3-58 0-66Z" fill="#ff7a45" stroke="#c2410c" stroke-width="1.6" stroke-linejoin="round"/>`
   + `<path d="M0-48C5-40 15-35 15-24A15 13 0 0 1-15-24C-15-32-6-37 0-48Z" fill="#ffb347"/>`
   + `<path d="M0-30C3-26 9-24 9-18A9 7 0 0 1-9-18C-9-23-3-26 0-30Z" fill="#fff3b0"/>`
   + `<g class="ag-arm l">${line("M-19-22L-27-30","#ff7a45",4.4)}</g><g class="ag-arm r">${line("M19-22L27-30","#ff7a45",4.4)}</g>`
   + eyes
   + `<ellipse cx="-12" cy="-25" rx="3.4" ry="2" fill="#ff5d8f" opacity=".5"/><ellipse cx="12" cy="-25" rx="3.4" ry="2" fill="#ff5d8f" opacity=".5"/>`
   + mouth
   + (mood==="party" ? g("translate(4 -62) rotate(18)",path("M-6 4L0-12L6 4Z","#9fcfff")+dot(0,-12,2,"#ffe48a")+line("M-4 0h8","#ff8fab",1.4)) : "")
   + (mood==="sleepy" ? txt(24,-50,"z",10,"#a08bd6")+txt(31,-60,"z",7,"#a08bd6") : "")
   + `</g>`;
}

/* ---------- the room (viewBox 800x560) ---------- */
const THEMES={
  lav:{L:"#e9dcff",R:"#dccbff",trim:"#c7b5ff",floor:"#f4d6b8",plank:"#e3bf9b",bg:"#ffd6e5"},
  mint:{L:"#dff7ea",R:"#cdf0dd",trim:"#9edfb3",floor:"#fbe3c2",plank:"#ecc99f",bg:"#fff1b8"},
  sky:{L:"#ddeeff",R:"#cbe3ff",trim:"#9fcfff",floor:"#f6dcc4",plank:"#e5c2a3",bg:"#ffd6e5"},
  peach:{L:"#ffe4d4",R:"#ffd5c0",trim:"#ffb38f",floor:"#f3d4b4",plank:"#e0b88f",bg:"#d6f0ff"},
  night:{L:"#4a3f7a",R:"#3e3468",trim:"#7a68c9",floor:"#8a6a8f",plank:"#76587c",bg:"#2a2350"}
};
const UPG=[[2,"fairy lights"],[3,"a window"],[4,"wallpaper"],[6,"a wall shelf"],[8,"hanging plants"],[10,"Agni's portrait"],[12,"a star garland"],[14,"a neon sign"]];
function skyFor(h){ return h>=20||h<5 ? ["#2b2a6b","#4a3f8f","night"] : h<9 ? ["#ffd1a8","#ffb3c7","morning"] : h<17 ? ["#9fd8ff","#d7f0ff","day"] : ["#ff9e80","#c7a6ff","evening"]; }
function room(lv,theme,hour){
  const T=THEMES[theme]||THEMES.lav, has=n=>lv>=n, night=theme==="night";
  const Lw="M90 325L400 170L400 20L90 175Z", Rw="M400 170L710 325L710 175L400 20Z", Fl="M400 170L710 325L400 480L90 325Z";
  let s=`<svg viewBox="0 0 800 560" class="room-svg" aria-hidden="true">`;
  s+=`<path d="${Fl}" fill="${T.floor}" stroke="${dkn(T.floor,.35)}" stroke-width="3" stroke-linejoin="round"/>`;
  for(let i=1;i<10;i++){ const t=i/10; s+=`<path d="M${f1(400-310*t)} ${f1(170+155*t)}L${f1(710-310*t)} ${f1(325+155*t)}" stroke="${T.plank}" stroke-width="2"/>`; }
  for(let i=0;i<10;i++) for(let j=0;j<3;j++){ const t=(i+.5)/10, u=((j+(i%2)*.5)+.5)/3.3; const x=400-310*t+310*u, y=170+155*t+155*u; s+=`<path d="M${f1(x)} ${f1(y)}l${f1(31*.35)} ${f1(-15.5*.35)}" stroke="${T.plank}" stroke-width="1.6" opacity=".0"/>`; }
  s+=`<path d="${Lw}" fill="${T.L}" stroke="${dkn(T.L,.35)}" stroke-width="3" stroke-linejoin="round"/><path d="${Rw}" fill="${T.R}" stroke="${dkn(T.R,.35)}" stroke-width="3" stroke-linejoin="round"/>`;
  if(has(4)){ s+=`<path d="${Lw}" fill="url(#hsDots)"/><path d="${Rw}" fill="url(#hsStars)"/>`; }
  s+=`<path d="M90 325L400 170L400 152L90 307Z" fill="${T.trim}" opacity=".85"/><path d="M400 170L710 325L710 307L400 152Z" fill="${dkn(T.trim,.08)}" opacity=".85"/>`;
  s+=`<path d="M400 20V170" stroke="${dkn(T.R,.3)}" stroke-width="2"/>`;
  const W=(m,inner)=>`<g transform="matrix(${m})">${inner}</g>`;
  const LW="1 -.5 0 1 90 175", RW="1 .5 0 1 400 20";
  // door (always)
  s+=W(RW,`<rect x="224" y="42" width="70" height="108" rx="32" ry="28" fill="#e8b88a" stroke="#9a6a4a" stroke-width="3"/><rect x="233" y="53" width="52" height="97" rx="25" ry="23" fill="#f6d3b0" stroke="#c98b5e" stroke-width="2"/><circle cx="277" cy="104" r="4.5" fill="#ffd35a" stroke="#b8860b" stroke-width="1.5"/><path d="M249 80a10 10 0 0 1 20 0" fill="#9fcfff" stroke="#c98b5e" stroke-width="2"/>${heart(259,124,1.1,"#ff8fab")}`);
  s+=W(RW,`<rect x="200" y="0" width="0" height="0"/>`);
  if(has(3)){ const [a,b,k]=skyFor(hour);
    s+=W(LW,`<rect x="44" y="24" width="96" height="78" rx="8" fill="#fffaf0" stroke="#c98b5e" stroke-width="3"/><rect x="51" y="31" width="82" height="64" rx="4" fill="${a}"/><rect x="51" y="63" width="82" height="32" fill="${b}" opacity=".7"/>`
      +(k==="night"? `<circle cx="112" cy="46" r="9" fill="#fff38a"/><circle cx="116" cy="43" r="8" fill="${a}"/>`+dot(66,44,1.6,"#fff")+dot(84,54,1.2,"#fff")+dot(74,38,1,"#fff") : k==="day" ? `<circle cx="110" cy="48" r="9" fill="#ffe36b"/>`+`<path d="M62 70c0-6 10-7 12-2 3-4 11-2 10 4h-22z" fill="#fff"/>` : `<circle cx="92" cy="76" r="12" fill="#ffe36b" opacity=".9"/>`)
      +`<path d="M92 31V95M51 63H133" stroke="#fffaf0" stroke-width="4"/><path d="M40 20C52 46 52 80 44 106L60 106C64 80 62 46 60 20Z" fill="#ffb3c7" stroke="#d9577f" stroke-width="2"/><path d="M144 20C132 46 132 80 140 106L124 106C120 80 122 46 124 20Z" fill="#ffb3c7" stroke="#d9577f" stroke-width="2"/><rect x="36" y="15" width="112" height="7" rx="3.5" fill="#c98b5e"/>`
      +`<rect x="40" y="102" width="104" height="8" rx="3" fill="#e8b88a" stroke="#9a6a4a" stroke-width="2"/>`); }
  if(has(6)) s+=W(LW,`<rect x="182" y="98" width="104" height="8" rx="3" fill="#e8b88a" stroke="#9a6a4a" stroke-width="2"/><path d="M194 106l6 10M274 106l-6 10" stroke="#9a6a4a" stroke-width="3"/>`
      +`<rect x="192" y="76" width="7" height="22" fill="#ff9fb8" stroke="#b5476a" stroke-width="1.4"/><rect x="200" y="80" width="6" height="18" fill="#9fcfff" stroke="#4f7ab0" stroke-width="1.4"/><rect x="207" y="74" width="7" height="24" fill="#ffe48a" stroke="#b39a3a" stroke-width="1.4"/>`
      +`<path d="M234 98h16l-2-14h-12z" fill="#f6a37b" stroke="#a8603d" stroke-width="1.4"/><path d="M242 84c-8-6-8-14-2-16 2 6 2 10 2 16zM242 84c6-8 12-10 14-6-4 4-8 6-14 6z" fill="#9edfb3" stroke="#4f9a68" stroke-width="1.4"/>`
      +`<circle cx="270" cy="88" r="9" fill="#ffd6a5" stroke="#b3805a" stroke-width="1.4"/><path d="M270 82v6l4 2" stroke="#7a4a32" stroke-width="1.4" fill="none"/>`);
  if(has(10)) s+=W(LW,`<rect x="208" y="24" width="56" height="58" rx="4" fill="#ffd35a" stroke="#b8860b" stroke-width="3"/><rect x="214" y="30" width="44" height="46" fill="#fff4e0"/>`+g("translate(236 72) scale(.55)",agni("happy"))+star(258,26,5,"#fff38a"));
  if(has(14)) s+=W(RW,`<rect x="84" y="44" width="118" height="28" rx="10" fill="#3b2a5a" stroke="#ff7ab8" stroke-width="2.5"/><text x="143" y="63.5" font-size="13" font-weight="800" text-anchor="middle" fill="#ffd6f5" font-family="'Baloo 2',system-ui,sans-serif" class="neon">MISSION 6 JAN</text>`);
  if(has(8)){ const hp=(x,c)=>`<path d="M${x} 0V30" stroke="#b0a090" stroke-width="2"/><circle cx="${x}" cy="2" r="3" fill="#c98b5e"/><path d="M${x-14} 30h28l-4 16h-20z" fill="${c}" stroke="#7a4a6a" stroke-width="2"/>`
      +`<path d="M${x-10} 44c-6 10-4 22-8 30M${x} 46c2 12-2 20 0 30M${x+10} 44c6 8 4 18 8 26" stroke="#5fae7a" stroke-width="2.4" fill="none"/>`
      +[[-14,56],[-12,68],[-2,62],[1,74],[12,60],[16,70],[-10,40],[10,40]].map(([dx,y])=>`<ellipse cx="${x+dx}" cy="${y}" rx="5" ry="3" fill="#9edfb3" stroke="#4f9a68" stroke-width="1.2" transform="rotate(${dx*3} ${x+dx} ${y})"/>`).join("");
    s+=W(LW,hp(172,"#ffb3c7")+hp(18,"#ffe48a")+hp(290,"#c7b5ff")); }
  if(has(2)){ let d="M96 182"; const pts=[]; for(let i=0;i<6;i++){ const x0=96+i*50, x1=x0+50, y0=182-i*25, y1=y0-25; d+=`Q${x0+25} ${y0-12+22} ${x1} ${y1}`; for(let k=1;k<4;k++){ const t=k/4; const qx=(1-t)*(1-t)*x0+2*(1-t)*t*(x0+25)+t*t*x1, qy=(1-t)*(1-t)*y0+2*(1-t)*t*(y0+10)+t*t*y1; pts.push([qx,qy]); } }
    s+=`<path d="${d}" stroke="#6b5a7a" stroke-width="1.6" fill="none"/>`+pts.map(([x,y],i)=>`<circle class="tw" style="animation-delay:${(i%5)*.35}s" cx="${f1(x)}" cy="${f1(y+4)}" r="4.4" fill="${["#fff38a","#ffb3c7","#9fcfff","#b8ecd1","#ffd6a5"][i%5]}" stroke="#fff" stroke-width="1.2"/>`).join(""); }
  if(has(12)){ let d=""; for(let i=0;i<6;i++){ const x0=404+i*50, y0=24+i*25; d+=(i?"":`M${x0} ${y0}`)+`Q${x0+25} ${y0+12+22} ${x0+50} ${y0+25}`; }
    s+=`<path d="${d}" stroke="#6b5a7a" stroke-width="1.6" fill="none"/>`;
    for(let i=0;i<6;i++) s+=g(`translate(${429+i*50} ${f1(24+i*25+30)})`,star(0,0,8,["#fff38a","#ffd6f5","#c7b5ff"][i%3])); }
  s+=`</svg>`;
  return s;
}
const nextUpg=lv=>UPG.find(([n])=>n>lv)||null;

window.DECOR={items, svg, agni, room, mountDefs, nextUpg, THEMES, UPG, SLOTS, spot};
})();
