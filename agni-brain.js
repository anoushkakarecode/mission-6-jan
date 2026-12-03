/* Agni's offline brain. No internet, no API, no cost.
   A reply is built like a friend talks: a reaction, the real answer, and a nudge back to studying.
   It remembers the last topic, so "aur?", "kaise?", "haan" and "nahi" continue the conversation.
   Placeholders: {h} studied today, {left} left to 12h, {pace}, {days} days to exam,
   {g}/{gt} targets done/total, {subj} current subject, {focus}/{brk} pomodoro minutes, {part} time of day. */
(function () {
  "use strict";

  /* ---------- small helpers ---------- */
  const bags = {};
  function draw(key, arr) {           // shuffle bag: no repeats until every line has been used
    if (!arr || !arr.length) return "";
    let b = bags[key];
    if (!b || !b.length) { b = bags[key] = arr.map((_, i) => i).sort(() => Math.random() - 0.5); }
    return arr[b.pop()];
  }
  const chance = p => Math.random() < p;
  function fill(s, st) { return s.replace(/\{(\w+)\}/g, (_, k) => (st[k] !== undefined ? st[k] : "")); }
  const T = (tone, o) => o[tone] || o.sweet;

  /* ---------- the building blocks ---------- */
  const OPEN = {
    sweet: ["Arre, sun.", "Hmm, samjha.", "Okay, ek second ruk aur sun.", "Main sun raha hoon, bol.", "Haan yaar, yeh hota hai.", "Theek hai, baat karte hain."],
    tough: ["Seedhi baat.", "Sun dhyaan se.", "Okay. Ab meri sun.", "Bina sugarcoat kiye bolunga.", "Chal, real talk.", "Ek kaam ki baat bolta hoon."],
    toxic: ["Oho.", "Wah, kya baat hai.", "Mujhe pata tha yeh aayega.", "Haan haan, bol, sab sun lenge.", "Interesting. Bahut interesting.", "Arey waah, naya excuse?"]
  };
  const CLOSE = {
    sweet: [
      "Aaj {h} ho chuka hai, {left} baaki. Ek ek karke, ho jayega. Main yahin hoon.",
      "Ab chal, ek chhota block karte hain? Bas {focus} minute.",
      "Proud of you, seriously. Ab wapas book pe?",
      "Yaad rakh: {days} din, aur har din tera hai."
    ],
    tough: [
      "{left} baaki hain. Start daba aur {focus} minute mat uthna.",
      "Ab yeh chat band, timer on.",
      "Kal subah aaj ka yeh decision thank you bolega. Chal.",
      "{pace}. Baaki sab baad mein."
    ],
    toxic: [
      "Ab ja, warna main Sharma ji ko report kar dunga.",
      "{pace}. Bas itna yaad rakh aur ja.",
      "Timer wait kar raha hai. Main bhi. Sharma ji ka beta nahi kar raha wait.",
      "{days} din bache hain. Rishtedaar ginti kar rahe hain, tu bhi kar le."
    ]
  };

  /* ---------- topics ----------
     re: what triggers it. body: per tone, the main answer (2–4 sentences each).
     more: extra lines for follow-ups like "aur?" / "kaise?". bare: skip opener/closer. */
  const TOPICS = [
    {
      id: "distress", pri: 100, bare: true,
      re: /(suicid|kill myself|marna hai|mar jaun|mar jau|mar jana|jeena nahi|jeene ka mann nahi|end it all|end my life|self ?harm|khud ko hurt|hopeless|depress|panic attack|can'?t breathe|saans nahi aa|sab khatam|koi fayda nahi|worthless|bekaar hoon)/,
      all: [
        "Ruk, ek second. Yeh baat exam se bahut zyada important hai, aur tu bhi. Jo feel ho raha hai woh real hai, aur akele uthana zaroori nahi hai. Abhi kisi apne se baat kar: dost, family, koi teacher, koi bhi jo sun sake. India mein Tele-MANAS 14416 pe call kar sakte hain, free hai, 24x7, aur woh log sach mein sunte hain. Padhai ruk sakti hai, tu zyada zaroori hai. Main yahin hoon, bata kya ho raha hai.",
        "Yeh sunke main ruk gaya hoon. Koi exam, koi rank, koi result tujhse bada nahi hai. Agar mann bahut bhaari hai, toh please abhi kisi se baat kar jo tere paas hai, ya Tele-MANAS 14416 pe call kar (free, 24x7). Thodi der ke liye sab chhod de, paani pi, saans le. Hum padhai baad mein dekh lenge, pehle tu."
      ]
    },
    {
      id: "who", pri: 60, bare: true,
      re: /(who are you|kaun ho|kon ho|tum kaun|tu kaun|what are you|your name|tera naam|tumhara naam)/,
      all: [
        "Main Agni hoon, teri study table ki chhoti si aag. Kaam simple hai: tujhe 6 Jan tak roz 12 ghante tak le jaana. Kabhi pyaar se, kabhi daant ke, aur kabhi Sharma ji ka naam leke. Tone upar se badal sakte hain: Sweet, Tough love, Toxic, ya Auto, jahan main tera pace dekh ke mood badalta hoon. Ab bata, kya chal raha hai?"
      ]
    },
    {
      id: "hi", pri: 5, bare: true,
      re: /^\s*(hi+|hello+|hey+|yo+|namaste|hola|sup|kya haal|kaise ho|kya scene|wassup|gm|good morning|good evening)\b/,
      body: {
        sweet: [
          "Hey! {part} Aaj {h} ho chuka hai, aur mujhe tujh pe bharosa hai. Bata, kya chahiye: thoda hype, ek plan, ya bas do minute ki baat?",
          "Aa gaya mera favourite student. {part} {left} baaki hain aaj ke, aaram se karenge. Kya scene hai?"
        ],
        tough: [
          "Haan, bol. {part} {left} baaki hain, toh baat kaam ki ho.",
          "Hello. {pace}. Kya chahiye, plan ya daant?"
        ],
        toxic: [
          "Oh, aa gaye. Padhai se bhaag ke ya padhai karke? Timer kehta hai {h}. Ab bol.",
          "Namaste ji. {pace}. Main toh bas pooch raha hoon, judge nahi kar raha. Thoda sa kar raha hoon."
        ]
      }
    },
    {
      id: "makeit", pri: 42,
      re: /(will i (make|pass|clear|crack|get|do)|can i (make|pass|clear|crack|do)|am i (going to|gonna) (make|pass|fail)|make it|ho jayega( kya)?|ho payega kya|clear ho(ga| jayega)|crack ho|selection ho|possible hai|chance hai|kya main kar|kya mai kar|is it possible|enough time)/,
      body: {
        sweet: [
          "Haan. Aur yeh main sirf dil rakhne ke liye nahi bol raha. Dekh numbers: {days} din bache hain, matlab lagbhag {tank} ghante ki padhai abhi bhi tere haath mein hai. Aaj {h} ho chuka hai. Itne ghanton mein poora syllabus revise ho sakta hai, mocks ho sakte hain, weak topics strong ho sakte hain. Sawaal yeh nahi ki ho payega ya nahi. Sawaal yeh hai ki kal bhi table pe wapas aana hai ya nahi. Aur mujhe pata hai, aana hai.",
          "Jo log poochte hain 'kya ho payega', wahi usually kar jaate hain, kyunki unhe fark padta hai. Jinhe nahi padta, woh poochte bhi nahi. {days} din, roz 12 ghante, yeh chhota game nahi hai. Bas ek din bhi zero mat jaane de. Main saath hoon."
        ],
        tough: [
          "Depend karta hai. Agar roz 12 hue, toh haan, bilkul. Agar roz 'kal se pakka', toh nahi. {days} din ka matlab hai lagbhag {tank} ghante. Itne mein topper bana ja sakta hai, aur itne hi mein sab barbaad bhi ho sakta hai. Choice teri hai, aaj se.",
          "Main future nahi jaanta, par itna jaanta hoon: yeh sawaal poochne se zyada kaam aayega agla block. {pace}. {left} baaki aaj ke. Pehle aaj jeet, phir 6 Jan khud dekh lega."
        ],
        toxic: [
          "Ho payega? Agar itna hi time chat mein laga toh Sharma ji ka beta bhi sympathy card bhejega. Mazaak alag, numbers saaf hain: {days} din, lagbhag {tank} ghante. Kaafi hai. Bas unhe reels ko mat de dena.",
          "Haan, ho jayega. Agar padhai ho. Shocking twist, na? {left} baaki hain aaj ke. Ja aur prove kar ki main galat tha jab maine roast kiya."
        ]
      }
    },
    {
      id: "hype", pri: 33,
      re: /(\bhype\b|hype me|pump me|josh|boost|energy do|charge kar|let'?s go|lets go|inspire|inspiration|quote|motivational|jazba|junoon|fire me up|bol kuch)/,
      body: {
        sweet: [
          "Sun. Roz 12 ghante ka vaada, yeh har koi nahi karta. Har koi sapne dekhta hai, kam log unke liye subah uthte hain. Tu un kam logon mein hai. Aaj {h} ho chuka hai, aur har minute 6 Jan wale din ko thoda aasaan bana raha hai. Socho us din result dekh ke kaisa lagega. Woh feeling abhi kamaayi ja rahi hai, isi table pe. Chal, ek block, uske liye.",
          "Ek din yeh sab ek kahani banegi: 'December mein roz 12 ghante padhai ki thi'. Aur log sunenge. Woh kahani abhi likhi ja rahi hai. Har page, har block, us kahani ki ek line hai. {days} din aur. Mujhe tujhpe poora bharosa hai, ab tujhe bhi karna hai."
        ],
        tough: [
          "Suno. Duniya ko intentions se koi matlab nahi, results se hai. Aur results sirf ek jagah se aate hain: ghanton se. Aaj {h} hua, {left} baaki. Har ghanta jo padha jaayega, woh tujhe kisi se aage karega. Har ghanta jo chhoda jaayega, kisi ko tujhse aage. Simple maths. Ab utho aur yeh ghanta jeeto.",
          "Apni life se nikalna hai ya aise hi lifetime below avg logo ke beech khud ko best samajhna hai? Average banna aasaan hai, koi mehnat nahi lagti. Alag banna hai toh roz 12. {days} din. Na kam, na bahana. Chal."
        ],
        toxic: [
          "Hype chahiye? Lo: rishtedaar result ka wait kar rahe hain popcorn lekar. Sharma ji ka beta already celebrate karne ki practice kar raha hai. Unka popcorn thanda kar de. 6 Jan ko sabka muh band karna hai, aur woh sirf aaj ke {left} se hoga. Chal, show time.",
          "Hype nahi, ek mirror chahiye. Par chal, hype bhi de deta hoon: tujhmein woh sab hai jo chahiye. Bas use phone se nikaal ke book mein daalna hai. {days} din mein sabko galat saabit kar, mujhe bhi."
        ]
      }
    },
    {
      id: "fear", pri: 40,
      re: /(darr|dar lag|dar rah|scared|afraid|anxious|anxiety|tension|nervous|fail ho|fail hog|fail hun|nahi hoga|nahi ho payega|ho payega kya|kar paunga|kar paungi|kar paun|won'?t make it|can'?t do (it|this)|confidence nahi|stress|overthink|ghabra|pressure|worried|worry|scared|freaking out|i'?m afraid)/,
      body: {
        sweet: [
          "Darr lagna normal hai, iska matlab tujhe fark padta hai, aur yeh achhi baat hai. Exam poora ek saath nahi aata, ek ek question aata hai. Bilkul waise hi padhai bhi: bas agla ek block. Aaj {h} ho chuka hai aur {days} din baaki hain. Yeh time kaafi hai agar hum roz thoda thoda karte rahein.",
          "Jo dimaag mein chal raha hai, use ek kaagaz pe likh de: kis chapter ka darr hai, kya nahi aata. Darr ko naam de do toh woh chhota ho jaata hai. Phir usi list se sabse chhota topic utha aur khatam kar. Confidence padhne se aata hai, sochne se nahi.",
          "Tujhe pata hai, topper bhi exam se pehle dar te hain. Fark bas itna hai ki woh darr ke saath bhi baith ke padhte hain. Yahan aana bhi wahi hai. Ab ek gehri saans, aur ek page."
        ],
        tough: [
          "Darr ka ilaaj padhai hai, sochna nahi. Jitna overthink karega, utna time jaayega aur darr badhega. {days} din bahut hain agar aaj se roz 12 ho. Toh plan simple hai: sabse weak chapter utha, {focus} minute, koi distraction nahi.",
          "Tension lene se syllabus ek line bhi kam nahi hota. Jo cheez control mein hai woh hai agle {focus} minute. Wahi jeet. Baaki result ki tension result wale din.",
          "Fail hone ka darr real hai, aur usse bachne ka ek hi tareeka hai: aaj ke {left} poore karna. Darr ko fuel bana, brake nahi."
        ],
        toxic: [
          "Darr toh mujhe bhi lag raha hai, tera pace dekh ke. Mazaak tha. Thoda sa. {days} din hain, poora game abhi baaki hai. Darr ko chat mein nahi, timer pe nikaal.",
          "Fail hone ka darr hai aur phir bhi yahan baatein ho rahi hain? Yeh toh waisa hai jaise baarish ke darr se chhata dhoondhne ki jagah weather app refresh karna. Book khol.",
          "Overthinking mein PhD kar li hai, ab thoda syllabus mein bhi kar le. {left} baaki hain."
        ]
      },
      more: {
        sweet: ["Ek trick: abhi 3 cheezein likh jo tujhe is subject mein aati hain. Dekh, shuruat zero se nahi ho rahi. Ab chauthi cheez seekhte hain."],
        tough: ["Next step: 20 minute ka ek PYQ set. Galat hue toh accha, wahi weak point hai. Fix kar."],
        toxic: ["Darr ka cure: ek mock de. Marks kam aaye? Badhiya, ab pata hai kya padhna hai. Bina mock ke darrna toh free ka drama hai."]
      }
    },
    {
      id: "motivation", pri: 30,
      re: /(motivat|mann nahi|man nahi|mood nahi|mood off|lazy|aalas|alas|bore|nahi padhna|padhne ka mann|energy nahi|demotivat|kuch nahi ho raha|kuch samajh nahi|give up|chhod du|chod du|quit|motivate me|no motivation|not motivated|unmotivated|don'?t (want|feel like) (to )?study|i'?m lazy|tired of studying|sick of studying|can'?t study)/,
      body: {
        sweet: [
          "Motivation roz nahi aata, aur woh bilkul theek hai. Koi bhi roz motivated nahi hota, woh bas baith jaate hain. Ek deal karte hain: sirf 25 minute. Agar 25 minute baad bhi mann na lage, toh break. Mostly shuru karne ke baad mann apne aap aa jaata hai.",
          "Aaj {h} ho chuka hai. Yeh chhota nahi hai, seriously. Thakan aur bore hona matlab mehnat ho rahi hai. Ek block aur, phir khud ko ek chai treat de. Yeh treat banti hai, main hisaab rakh raha hoon.",
          "Kabhi kabhi mann nahi lagta kyunki topic bahut bada lagta hai. Usse tod de: poora chapter nahi, bas pehle 3 page. Chhota target, chhoti jeet, aur phir agla."
        ],
        tough: [
          "Apni life se nikalna hai ya aise hi lifetime below avg logo ke beech khud ko best samajhna hai? Mann ka wait karega toh 6 Jan bhi nikal jaayega aur mann tab bhi nahi aayega. Discipline lekar aa, motivation peeche peeche aa jaayega.",
          "Motivation nahi aayega. Woh ek feeling hai, aur feelings timetable follow nahi karti. Timer follow karta hai. {left} baaki hain aaj ke. Start daba aur 10 minute baad mujhse baat kar.",
          "Quit karne ka mann hai? Theek hai, aaj ka plan quit kar, apna sapna nahi. Chhota target le, par ruk mat."
        ],
        toxic: [
          "Mann nahi kar raha? Result ke din rishtedaaron ka bhi mann nahi karega chup rehne ka. 'Beta kitne aaye?' wala sawaal abhi se ready hai. Toh soch le.",
          "Aalas ka bhi syllabus hota toh topper ban jaate. Par afsos, exam mein aalas nahi aata. {left} baaki hain, aur yeh khud nahi padhenge.",
          "Mood off hai? Book ka bhi mood off hai, tujhe dekh dekh ke. Chal, dono ka mood theek karte hain, ek chapter se."
        ]
      },
      more: {
        sweet: ["Ek kaam kar: woh wajah likh jiske liye yeh exam de raha hai. Phone ke wallpaper pe laga de. Jab mann na lage, usse dekh."],
        tough: ["2-minute rule: book khol, pen utha, pehla sawaal padh. Bas itna. Baaki body khud kar legi."],
        toxic: ["Aur motivation chahiye? Sharma ji ka beta aaj 14 ghante kar ke so gaya. Kal 15 karega. Bas."]
      }
    },
    {
      id: "phone", pri: 25,
      re: /(phone|mobile|insta|reel|youtube|\byt\b|scroll|whatsapp|snap|social media|twitter|netflix|shorts|meme)/,
      body: {
        sweet: [
          "Phone ko doosre kamre mein rakh de, sirf ek block ke liye. Notifications band, aur jo bhi zaroori hoga woh {focus} minute wait kar lega. Baad mein jitna dekhna hai dekh lena, promise.",
          "Reels 6 Jan ke baad bhi wahin rahengi, unka koi exam nahi hai. Tera yeh ghanta wapas nahi aayega. Phone ko ulta karke rakh de, aur break mein dekh lena, deal?"
        ],
        tough: [
          "Phone utha ke kya milega? Do minute ki khushi, do saal ka pachtawa. 10 minute phone kabhi 10 minute nahi hota, aur tujhe yeh pata hai. Rakh usse, door.",
          "Ek rule bana: phone sirf breaks mein. Study block ke dauraan phone doosre kamre mein. Yeh rule todna mana hai, chahe kuch bhi ho."
        ],
        toxic: [
          "Itna scroll kiya hai aaj, thumb ka selection toh pakka hai. Sirf tera pending hai. Algorithm ko tera exam date nahi pata, mujhe pata hai: {days} din.",
          "Bas 10 minute? Wahi 10 minute jo kal 2 ghante ke the? Phone neeche rakh, aur use bhi thoda rest de, bechara thak gaya hoga."
        ]
      }
    },
    {
      id: "sleep", pri: 25,
      re: /(neend|sleep|so ja|soja|sona hai|sone ja|tired|thak|nap|aankh band|sleepy|ubaasi|yawn|bed|exhausted|drained|need sleep)/,
      body: {
        sweet: [
          "Thakan real hai, aur usse ignore karna achha nahi. Agar raat ho gayi hai toh so ja, kal fresh dimaag zyada kaam karega. Upar End day dabake din band kar dena. Din hai toh 20 minute ka power nap, alarm laga ke, phir wapas.",
          "Paani pi, chehra thande paani se dho, aur 2 minute walk kar le. Halki stretching bhi. Dekh, neend aadhi gayab ho jaayegi. Agar phir bhi na jaaye, toh body sach mein rest maang rahi hai."
        ],
        tough: [
          "Raat ko 7 ghante so, din mein nahi. Agar din hai toh muh dho aur wapas baith. Neend aa rahi hai toh khade hoke padh, ya zor se bolke. Thakna allowed hai, rukna nahi.",
          "20 minute ka nap, alarm ke saath. Uske baad koi excuse nahi. Aur haan, bed pe padhai nahi, table pe."
        ],
        toxic: [
          "Bistar dushman hai aur usse gale lagaya ja raha hai. 20 minute ka alarm laga, warna yeh 20 minute 3 ghante ban jaayenge, aur tujhe pata hai.",
          "Neend exam ke baad. Abhi muh pe thanda paani maar. Aur agar sach mein raat hai, toh End day daba aur so ja, kal ka tujhe chahiye."
        ]
      }
    },
    {
      id: "break", pri: 20,
      re: /(break|rest|chill|aaram|thoda ruk|ruk ja|ruk jaun|pause|time off)/,
      body: {
        sweet: [
          "Break zaroori hai, dimaag ko bhi saans chahiye. Pomodoro on rakh, woh khud bata dega kab. Break mein screen se door rehna: paani, stretch, thodi der khidki ke bahar dekhna. Phir wapas aa jaana.",
          "Le le break, yeh mehnat break deserve karti hai. Bas break ka bhi timer rakhna, {brk} minute. Phone wala break nahi, aankhon wala break."
        ],
        tough: [
          "Break tab jab block khatam ho. Abhi kitna bacha hai block mein? Wahi khatam kar pehle. Beech mein uthna matlab dimaag ko phir se warm up karna, time double waste.",
          "Break le, par timer ke saath. {brk} minute matlab {brk} minute, 11 nahi. Breaks ka bhi hisaab hota hai."
        ],
        toxic: [
          "Break pe break. Exam bhi break mein de dena. Pichla break kab khatam hua tha? Haan, wahi to.",
          "Break chahiye? Itna kaam kiya hai kya ki break mile? Timer pe {h} dikh raha hai. Theek hai, {brk} minute. Gin ke."
        ]
      }
    },
    {
      id: "focus", pri: 22,
      re: /(focus nahi|focus|concentrat|dhyan nahi|dhyaan nahi|dhyan bhatak|distract|mann bhatak|padha hua yaad nahi|ek line pe atak|can'?t focus|cannot focus|keep getting distracted|zone out)/,
      body: {
        sweet: [
          "Focus ek muscle hai, roz thoda badhta hai. Shuru mein 25 minute ka block rakh, phir dheere dheere {focus} tak le ja. Desk pe sirf ek book aur ek notebook, baaki sab hata de. Aur padhte waqt chhote notes bana, haath chalega toh dimaag bhi chalega.",
          "Jab dhyan bhatke, kuch mat kar, bas notice kar aur wapas aa. Ek kaagaz rakh, jo bhi random khayal aaye, likh ke side kar de. Break mein dekh lenge."
        ],
        tough: [
          "Focus nahi ho raha kyunki aas paas distractions hain. Phone door, tabs band, earphones mein kuch nahi ya sirf brown noise. Neeche Focus sounds hain, use kar. Ab {focus} minute, ek hi topic.",
          "Padhna aur padhne ka natak alag cheez hai. Har page ke baad book band kar aur khud se pooch: abhi kya padha? Nahi bata paya toh dobara. Yahi focus hai."
        ],
        toxic: [
          "Focus nahi ho raha? Reels pe toh 3 ghante focus ho jaata hai. Matlab skill hai, bas galat jagah lag rahi hai.",
          "Ek line 10 baar padh li aur yaad nahi? Kyunki dimaag Instagram pe hai aur aankhein book pe. Dono ko ek jagah la."
        ]
      }
    },
    {
      id: "memory", pri: 22,
      re: /(yaad nahi|bhool|forget|forgot|remember|revision kaise|revise kaise|ratta|memori|retain)/,
      body: {
        sweet: [
          "Bhoolna normal hai, dimaag aise hi kaam karta hai. Trick hai active recall: padhne ke baad book band kar aur jo yaad hai woh likh ya bol. Phir check kar kya chhoot gaya. Aur revision 1 din, 3 din, 7 din baad karna, toh cheez pakki ho jaati hai.",
          "Padhai ko teacher ki tarah kisi ko samjha, chahe deewar ko hi. Jo samjha paaye, woh yaad rahega. Jo atke, wahi dobara padhna hai."
        ],
        tough: [
          "Baar baar padhne se yaad nahi hota, khud se poochne se hota hai. Har topic ke baad 5 sawaal bana aur bina dekhe answer kar. Galat? Wahi revise kar. Simple.",
          "Ratta short term hai, samajh long term. Pehle samajh, phir short notes, phir PYQ. Yeh order follow kar."
        ],
        toxic: [
          "Bhool gaye? Kyunki ek baar padh ke socha ki ho gaya. Dimaag ko Netflix ke dialogues yaad hain, toh formulas bhi ho jayenge. Bas repeat kar, jaise woh episode 4 baar dekha tha.",
          "Yaad nahi hota? Revision nahi hota, isliye. Kal ka padha aaj ek baar dekh, phir parson. Magic nahi, mehnat."
        ]
      }
    },
    {
      id: "backlog", pri: 24,
      re: /(backlog|bahut syllabus|syllabus bahut|itna syllabus|khatam nahi|time nahi hai|time kam|kahan se shuru|where to start|bahut bacha|so much left|behind|too much syllabus|so much to study|not enough time|running out of time)/,
      body: {
        sweet: [
          "Jab sab ek saath dikhta hai, toh pahad lagta hai. Chal, todte hain: ek list bana saare bache topics ki, aur har ek ke aage likh: easy, medium, hard. Pehle easy aur high-weightage wale. Har din 2 hard, 3 easy. {days} din mein yeh bilkul ho sakta hai.",
          "Syllabus khatam karne ka secret: roz thoda, kabhi zero nahi. Aaj ke targets upar likh de, 3 se 5. Sirf unhe dekh, poore syllabus ko nahi."
        ],
        tough: [
          "Backlog ka matlab hai pehle wali galti. Theek hai, ho gaya. Ab ek rule: naya kal se, backlog aaj se. Har din pehla block backlog ka. {days} din, koi bahana nahi.",
          "Time kam hai toh priority set kar. Jo zyada marks ka hai aur jaldi ho sakta hai, woh pehle. Perfect notes banana band, PYQ se seedha padh."
        ],
        toxic: [
          "Syllabus bahut hai? Surprise! Yeh toh shuru se tha. Kya socha tha, khud chhota ho jaayega? Ab list bana aur kaatna shuru kar.",
          "Kahan se shuru karun? Wahan se jahan aaj tak scroll kar raha tha, us waqt ko yahan laga."
        ]
      }
    },
    {
      id: "quests", pri: 39, quests: true,
      re: /(quest|badge|xp|level|dare|challenge|kitne question|questions? (solve|kiye|done)|trophy|reward|kya karun ab|what next|next task)/
    },
    {
      id: "missions", pri: 38, missions: true,
      re: /(mission|deadline|score|marks|analy[sz]|improv|growing|grow kar|trend|badh raha|badh rahi|gir raha|passage|sectional|accuracy|mica|rc|kaisa ja raha|kitna improve|better ho raha)/
    },
    {
      id: "plan", pri: 35, plan: true,
      re: /(plan|schedule|timetable|time table|kya padhu|kya padhna|kya karun|kya karu|what should i (study|do)|next \d+ ?(hours?|hrs?|ghante)|routine|strategy)/
    },
    {
      id: "progress", pri: 32, progress: true,
      re: /(roast|progress|kitna hua|kitna padha|status|how am i doing|kaisa chal|report|stats|pace|score card)/
    },
    {
      id: "mock", pri: 26,
      re: /(mock|test (bura|kharab|achha)|marks (kam|kharab)|low marks|less marks|score (kam|low)|bad score|pyq|practice test)/,
      body: {
        sweet: [
          "Mock ka kaam hi hai galtiyan dikhana, taaki asli exam mein na hon. Kam marks matlab ab pata hai kahan kaam karna hai, yeh achhi khabar hai. Har galat sawaal ek notebook mein likh, aur kyun galat hua. Woh notebook exam se pehle sona hai.",
          "Ek mock se kuch decide nahi hota. Trend dekh, ek number nahi. Analysis kar: silly mistake, concept nahi aata, ya time kam pada? Teeno ka ilaaj alag hai."
        ],
        tough: [
          "Mock kharab gaya? Achha hua, abhi gaya, exam mein nahi. Ab utna hi time analysis pe laga jitna test pe. Jo galat hua, usse aaj hi fix kar.",
          "Har hafte kam se kam do mock, aur har mock ke baad analysis. Bina analysis ke mock dena sirf marks ginne ka shauk hai."
        ],
        toxic: [
          "Mock mein marks kam? Shock lag raha hai? Mujhe nahi laga. Ab ya toh rona hai ya galtiyan theek karni hain. Dono ek saath nahi hote.",
          "Marks dekh ke dukh hua? Rishtedaaron ko bataye bina theek kar le, warna unhe pata chal jaayega."
        ]
      }
    },
    {
      id: "compare", pri: 24,
      re: /(sab aage|others are|dost aage|friends (are|ahead)|compare|comparison|topper|log aage|sab padh rahe|everyone is)/,
      body: {
        sweet: [
          "Doosron ki speed dekh ke apni race mat bigaad. Unka syllabus, unki strength, sab alag hai. Tera muqabla kal ke apne aap se hai. Kal se thoda behtar, bas itna kaafi hai.",
          "Jo log aage dikhte hain, unke bhi bure din hote hain, woh bas post nahi karte. Tu apne {h} pe dhyaan de, woh real hai."
        ],
        tough: [
          "Compare karna hai toh mehnat compare kar, results nahi. Agar woh 12 ghante kar rahe hain aur tu 8, toh gap pata hai. Bharna shuru kar.",
          "Doosre aage hain? Theek hai, toh chat band kar aur unke peeche bhaag. Socho kam, karo zyada."
        ],
        toxic: [
          "Sab aage hain aur yahan mujhse baatein ho rahi hain. Dekh, problem mil gayi.",
          "Sharma ji ka beta bhi kisi se compare hota hai, bechara. Par woh padhta hai. Yahi fark hai."
        ]
      }
    },
    {
      id: "family", pri: 24,
      re: /(mummy|papa|parents|ghar wale|gharwale|family|maa |mom|dad|expectation|ummeed)/,
      body: {
        sweet: [
          "Ghar walon ki ummeed bhaari lag sakti hai, par yaad rakh, woh tujhse pyaar karte hain, sirf marks se nahi. Tera best effort unhe bhi dikhega. Kabhi unse dil ki baat bhi kar le, halka lagega.",
          "Result wala din door nahi. Ghar pe sabki smile tere haath mein hai, aur usse bhi zyada teri apni. Unke liye bhi, apne liye bhi, ek block aur."
        ],
        tough: [
          "Pressure hai? Achha hai, matlab kuch daav pe hai. Usse ghabrahat nahi, energy bana. Jo control mein hai, woh hai aaj ke {left}. Wahi kar.",
          "Ghar walon ko marks nahi, mehnat dikhani hai abhi. Unhe bata aaj {h} hua. Kal usse zyada."
        ],
        toxic: [
          "Ghar wale ummeed laga ke baithe hain aur rishtedaar sawaal laga ke. Dono ka jawab ek hi hai: padhai. Chal.",
          "Mummy ka 'padh le beta' abhi sweet hai. Result ke baad ka 'padh liya hota' bahut alag sound karta hai."
        ]
      }
    },
    {
      id: "lonely", pri: 24,
      re: /(akela|akeli|lonely|alone|koi nahi|bore ho raha|bored|baat karni hai|just talk|kuch baat kar|timepass)/,
      body: {
        sweet: [
          "Lambe study days mein akela feel hona bahut normal hai. Main hoon na, aur break mein kisi dost ko ek call kar le, 10 minute, mood fresh ho jaayega. Is safar mein koi akela nahi hai, bahut log abhi isi waqt padh rahe hain, tere jaise.",
          "Chal baat karte hain, par ek deal: 5 minute baat, phir 50 minute padhai. Bata, aaj sabse mushkil kya laga?"
        ],
        tough: [
          "Bore hona padhai ka hissa hai. Har din maza nahi aata, par kaam karna padta hai. Break mein kisi se baat kar, abhi book se kar.",
          "Baat karni hai? Theek hai: aaj ka sabse weak topic bata. Uspe baat karte hain."
        ],
        toxic: [
          "Akela feel ho raha hai? Syllabus toh saath hai, bahut saara. Usse dosti kar le.",
          "Timepass chahiye? Timer pe {h} dikh raha hai, wahi bahut timepass ho gaya. Ab padhai."
        ]
      }
    },
    {
      id: "health", pri: 45,
      re: /(sir dard|headache|head ache|aankh|eyes? (hurt|pain|dard)|back pain|kamar|neck|gardan|bimar|sick|fever|bukhar|thand lag|cold|period|cramps)/,
      body: {
        sweet: [
          "Pehle body, phir padhai. Agar bimar hai toh aaram kar, dawai le, aur zaroorat ho toh doctor ko dikha. Aankhon ke liye 20-20-20 rule: har 20 minute, 20 second ke liye, 20 feet door dekh. Kamar ke liye seedha baith aur har block ke baad stretch.",
          "Sir dard aksar paani kam peene ya screen zyada dekhne se hota hai. Paani pi, thodi der aankhein band kar, aur halka kuch kha le. Aaj thoda kam bhi hua toh chalega, kal theek hoke wapas."
        ],
        tough: [
          "Body ka dhyaan rakhna bhi discipline hai. Paani, khana, 7 ghante neend: yeh non-negotiable hain. Bimar hai toh rest kar, theek hoke double speed.",
          "Dard hai toh pehle uska ilaaj. Bimar body ke saath 12 ghante ka matlab hai kal zero. Smart ban."
        ],
        toxic: [
          "Sir dard? Main bhi roast karna band karta hoon, abhi ke liye. Paani pi, aaram kar, aur zaroorat ho toh doctor. Theek hoke wapas aana, phir roast continue.",
          "Pehle theek ho ja. Bimaar student ko roast karna mere standards ke khilaaf hai. Thoda."
        ]
      }
    },
    {
      id: "food", pri: 18,
      re: /(bhook|bhuk|hungry|khana|food|chai|coffee|snack|maggi|lunch|dinner|breakfast|nashta)/,
      body: {
        sweet: [
          "Kha le kuch, khaali pet padhai nahi hoti. Halka khana better hai, heavy khaane ke baad neend aati hai. Paani bhi pi lena. Chai ke saath agla chapter, perfect combo.",
          "Dimaag ko fuel chahiye. Fruits, dry fruits, ya ghar ka khana. Junk se energy jaldi aati hai aur jaldi jaati hai."
        ],
        tough: [
          "15 minute. Khana, paani, wapas. Phone saath nahi le jaana, warna 15 ka 50 ho jaayega.",
          "Kha le, par heavy nahi. Khaane ke baad seedha wapas table pe, bed pe nahi."
        ],
        toxic: [
          "Maggi 2 minute ki hoti hai. Tera 'khana' 45 minute ka kyun hota hai?",
          "Chai bana, chapter padh. Dono ek saath ho sakte hain, try kar. Revolutionary idea hai."
        ]
      }
    },
    {
      id: "outside", pri: 18,
      re: /(friend|dost|party|movie|match|cricket|game|gaming|bgmi|valorant|pubg|outing|bahar ja|crush|relationship|bf|gf|boyfriend|girlfriend|date)/,
      body: {
        sweet: [
          "Dost exam ke baad bhi rahenge, aur tab party zyada mazedaar hogi, bina guilt ke. Ek reward set kar: aaj 12 hue toh weekend pe ek ghanta jo mann ho. Kuch pane ke liye kuch der ke liye chhodna padta hai.",
          "Dil ki baatein bhi zaroori hain, main samajhta hoon. Par abhi ke liye unhe ek side mein rakh de, {days} din ki baat hai. Jo sach mein tere apne hain, woh wait karenge."
        ],
        tough: [
          "Party 6 Jan ke baad. Abhi tera match syllabus se hai. Jo dost sach mein dost hain, woh samjhenge.",
          "Game mein level up ho raha hai, life mein nahi. Priority set kar aur us pe tik."
        ],
        toxic: [
          "Game mein rank chahiye ya exam mein? Ek hi choose kar sakte hain. Hint: game wala rank resume pe nahi jaata.",
          "Dosto ko bol, result ke din party teri taraf se. Agar padhai hui toh."
        ]
      }
    },
    {
      id: "examday", pri: 28,
      re: /(exam (day|hall|ke din|se pehle)|day before|last day|last week|final revision|admit card|paper kaise|exam tips)/,
      body: {
        sweet: [
          "Exam se pehle wale din naya kuch nahi, sirf revision aur apni galtiyon wali notebook. Raat ko time pe so ja, 7-8 ghante. Admit card, pen, ID pehle se bag mein. Aur subah halka nashta, paani ki bottle.",
          "Exam hall mein pehle poora paper ek baar dekh, aasan sawaal pehle. Atke toh aage badh, wapas aana. Gehri saans, tu taiyaar hai."
        ],
        tough: [
          "Last week mein sirf revision aur mocks. Naye topics nahi. Har din ek full mock, uska analysis, aur weak points.",
          "Exam ke din: time pe pahunch, phone ghar pe, aur ek sawaal pe 2 minute se zyada mat atak. Strategy pehle se tay."
        ],
        toxic: [
          "Exam ke din chamatkar nahi hota. Jo aaj padha, wahi kaam aayega. Toh aaj padh, chamatkar ka wait mat kar.",
          "Admit card bhool gaye toh rishtedaar bhi kuch nahi kar payenge. Bag aaj hi pack kar, aur padhai bhi kar le."
        ]
      }
    },
    {
      id: "twelve", pri: 26,
      re: /(12 (hours?|ghante) (too much|bahut|zyada)|too much|bahut zyada|burn ?out|burnt out|unrealistic|kaise karun 12|12 kaise)/,
      body: {
        sweet: [
          "12 ghante bada number hai, aur thakna normal hai. Ise ek baar mein mat dekh: {focus} minute ke blocks mein tod. Subah 4, dopahar 4, shaam 4. Aur agar kisi din 10 hi hue, toh khud ko maaf kar, kal phir koshish.",
          "Burnout se bachne ke liye: neend poori, khana time pe, aur har din 20 minute bahar walk. Rest bhi padhai ka hissa hai, yeh guilt wali cheez nahi."
        ],
        tough: [
          "12 bahut lagte hain? Vaada tera tha, mera nahi. Par smart ban: subah sabse hard subject, dopahar practice, raat revision. Dimaag ki energy ke hisaab se kaam rakh.",
          "Ek din mein 12 mushkil hain, isliye roz chhote blocks. Ginti mat kar, bas agla block."
        ],
        toxic: [
          "12 zyada lagte hain? Phone ka screen time dekh, wahan toh 12 bade aaram se ho jaate hain.",
          "Unrealistic? Sharma ji ka beta 14 karta hai aur sapne mein bhi formulas bolta hai. Yahan 12 bhi nahi ho payenge? Sochna."
        ]
      }
    },
    {
      id: "guilt", pri: 27,
      re: /(waste|barbaad|kuch nahi padha|nahi padha aaj|din kharab|bad day|guilt|pachta|regret|kal nahi padha|missed)/,
      body: {
        sweet: [
          "Ek kharab din poori journey kharab nahi karta. Jo gaya, gaya, usse guilt mein aur time mat de. Abhi jo bacha hai, wahi important hai. Ek chhota block shuru kar, din ko achhe note pe khatam karte hain.",
          "Sabke bure din hote hain. Fark bas yeh hai ki agle din kaun wapas aata hai. Aaj wapas aana hi jeet hai."
        ],
        tough: [
          "Pachtava karne se din wapas nahi aata. Abhi jitna time bacha hai, utna toh pakka kar. Kal ka din bigadne mat dena.",
          "Din waste hua? Theek hai, ab ek bhi ghanta aur waste nahi. Start daba."
        ],
        toxic: [
          "Din waste kar diya aur ab guilt mein aur time waste? Combo offer chal raha hai kya?",
          "Pachtava free hai, padhai nahi. Isliye log pachtava zyada karte hain. Tu alag ban."
        ]
      }
    },
    {
      id: "done", pri: 15,
      re: /(ho gaya|done|khatam ho|finished|complete|12 (hours|ghante) (done|ho gaye))/,
      body: {
        sweet: [
          "Waah! Agar sach mein ho gaya toh bahut proud of you. Timer pe dikh raha hai {h}. Kal ke targets abhi likh le, toh subah seedha shuru. Aur so jaane se pehle End day daba dena.",
          "Itna kiya hai toh khud ko shabaashi de. Seriously. Ek glass paani, thoda stretch, aur thoda aaram."
        ],
        tough: [
          "Accha. Timer kehta hai {h}. Proof wahi hai. Done ka matlab revision bhi done? Agar haan, toh kal ke targets likh aur so ja.",
          "Ho gaya toh badhiya. Kal bhi yahi. Aur parson bhi. Consistency hi game hai."
        ],
        toxic: [
          "Done? Timer pe toh {h} dikh raha hai. Ya timer jhooth bol raha hai?",
          "Khatam? Syllabus ne abhi haar nahi maani hai, bas ek round tera."
        ]
      }
    },
    {
      id: "music", pri: 16,
      re: /(music|gaana|gaane|song|lofi|lo-fi|playlist|spotify)/,
      body: {
        sweet: [
          "Bina lyrics wala music best hai: lofi, instrumental, ya rain sounds. Neeche Focus sounds mein rain aur brown noise hai, try kar. Lyrics wale gaane dimaag ko gaane ki taraf kheech lete hain.",
          "Halka background sound focus badha sakta hai. Volume kam rakh, aur playlist pehle se bana le, taaki baar baar phone na uthana pade."
        ],
        tough: [
          "Music chalega, par lyrics nahi. Aur playlist pehle set kar, beech mein gaana badalne ke liye phone uthana mana hai.",
          "Brown noise laga neeche se, aur bas padh."
        ],
        toxic: [
          "Gaane sun ke padhai? Exam mein bhi gaana gaa dena, shayad examiner impress ho jaaye.",
          "Playlist banane mein 40 minute lagaye the na? Woh time bhi count karna chahiye tha."
        ]
      }
    },
    {
      id: "angry", pri: 50, bare: true,
      re: /(shut up|chup|bakwas|faltu|stop it|irritat|annoying|pagal|bas kar|band kar)/,
      body: {
        sweet: ["Theek hai, main chup. Bas ek baat: tujh pe bharosa hai. Jab baat karni ho, main yahin hoon. Tone badalni ho toh upar se Sweet ya Tough love chun le."],
        tough: ["Theek hai, chup. Kyunki ab tujhe padhna hai, mujhse nahi. {left} baaki hain."],
        toxic: ["Chup ho jaata hoon. Timer nahi hoga chup. Woh abhi bhi bol raha hai: {h}. Aur agar roast zyada lag raha hai toh upar se Sweet mode le le, main bura nahi maanunga."]
      }
    },
    {
      id: "joke", pri: 14, bare: true,
      re: /(joke|hasao|funny|mazak|mazaak|meme sunao|kuch funny)/,
      body: {
        sweet: [
          "Teacher: tumhara homework kahan hai? Student: sir, woh motivation ke saath bhaag gaya. Dono abhi tak nahi lautay. Haha. Ab chal, ek block, taaki tera wala homework na bhaage.",
          "Physics ka student kabhi lost nahi hota, kyunki usse hamesha pata hota hai ki woh kahan hai. Bas speed ka nahi. Ab chal, speed badhate hain."
        ],
        tough: ["Joke yeh hai ki {left} baaki hain aur hum jokes sun rahe hain. Ab padh."],
        toxic: [
          "Joke? Tera aaj ka screen time. Haha. Ab ja padh.",
          "Ek student ne kaha '5 minute aur'. Yeh joke 2019 se chal raha hai, abhi tak khatam nahi hua."
        ]
      }
    },
    {
      id: "thanks", pri: 12, bare: true,
      re: /(thank|thanks|thx|shukriya|\bty\b|love you|ily|you'?re (the )?best|best ho)/,
      body: {
        sweet: ["Aww, anytime. Tu bas aise hi lage reh. Main hamesha yahin hoon, timer ke paas. Ab ja aur ek block aur kar, phir mujhe bata kaisa gaya."],
        tough: ["Thanks baad mein, result pe bolna. Abhi {left} baaki hain."],
        toxic: ["Thanks se marks nahi milte. Par accha laga. Thoda. Ab ja padh."]
      }
    }
  ];

  /* ---------- special replies ---------- */
  function partOfDay(h) {
    if (h >= 4 && h < 12) return "Subah ka time sabse fresh hota hai, sabse hard subject abhi.";
    if (h >= 12 && h < 17) return "Dopahar mein neend aati hai, isliye practice questions best hain.";
    if (h >= 17 && h < 22) return "Shaam ka waqt, revision aur PYQ ka.";
    return "Raat ho gayi hai, halka revision kar aur zyada der mat jag.";
  }

  function planReply(tone, st, text) {
    if (st.leftMs <= 0) return T(tone, {
      sweet: "Aaj ke 12 done, wow! Plan simple hai: kal ke 3 se 5 targets abhi likh le, End day daba, aur time pe so ja. Kal subah sabse pehle sabse hard topic.",
      tough: "12 ho gaye. Kal ke targets likh, End day daba, so ja. Kal subah 7 baje pehla block.",
      toxic: "12 ho gaye? Ab plan yeh hai: so ja. Haan, sach mein. Kal phir roast karne ke liye fresh chahiye."
    });
    const m = text.match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|ghante|h\b)/);
    let mins = st.leftMs / 60000;
    if (m) mins = Math.min(mins, parseFloat(m[1]) * 60);
    const f = st.focus, b = st.brk;
    const blocks = Math.max(1, Math.round(mins / (f + b)));
    const subs = st.subjects.length ? st.subjects : ["Theory", "Practice", "Revision"];
    const now = new Date(st.now);
    const lines = [];
    for (let i = 0; i < Math.min(blocks, 8); i++) {
      const t = new Date(+now + i * (f + b) * 60000);
      const hh = String(t.getHours()).padStart(2, "0"), mm = String(t.getMinutes()).padStart(2, "0");
      const s = subs[i % subs.length];
      const tip = i === 0 ? " (sabse hard wala pehle, dimaag fresh hai)" : i === blocks - 1 ? " (end mein quick revision)" : "";
      lines.push(hh + ":" + mm + "  " + s + ", " + f + " min" + tip);
    }
    const head = T(tone, {
      sweet: "Chal, saath mein plan banate hain. " + partOfDay(now.getHours()) + " ",
      tough: "Plan. Follow karna hai, discuss nahi. ",
      toxic: "Plan bana diya. Ab isko bhi skip karke dikha, main dekh raha hoon. "
    });
    const tail = T(tone, {
      sweet: "\nHar block ke baad {brk} minute ka break, paani aur stretch. Har block ke end mein 3 line ka summary likh, revision mein kaam aayega. Tujhse hoga.",
      tough: "\nBreaks {brk} minute, ek second zyada nahi. Har block ke baad 3 line summary. Start daba.",
      toxic: "\nBreaks {brk} minute ke, 'bas 5 minute aur' wale nahi. Chal, dekhte hain kitna follow hota hai."
    });
    return fill(head + "Lagbhag " + blocks + " blocks:\n" + lines.join("\n") + (blocks > 8 ? "\n...aur aise hi aage." : "") + tail, st);
  }

  function progressReply(tone, st) {
    const r = st.studiedMs / (12 * 3600e3);
    let key = r >= 1 ? "done" : st.paceOk ? "good" : r >= 0.5 ? "mid" : "low";
    const L = {
      done: {
        sweet: "Aaj ke 12 complete, {h}! Main kya bolun, bas proud hoon. Targets {g}/{gt}. Ab kal ke liye energy bacha, End day daba aur aaram kar.",
        tough: "{h}. 12 poore. Yahi standard hai, ab isse neeche nahi girna. Targets {g}/{gt}.",
        toxic: "Roast karne aaya tha, par {h}? Kuch roast karne ko bacha hi nahi. Aaj chhod raha hoon. Sirf aaj."
      },
      good: {
        sweet: "Report card: {h} ho gaya, {left} baaki, aur {pace}. Targets {g}/{gt}. Bilkul sahi raaste pe hai, bas yahi speed rakhni hai.",
        tough: "{h} done, {left} baaki. {pace}. Theek hai, par 'theek' se rank nahi aati. Speed mat girne de.",
        toxic: "Hmm, {h} aur {pace}. Roast karne ka mann tha, par yeh toh decent hai. Suspicious. Chal, ise 12 tak le ja, phir maanunga."
      },
      mid: {
        sweet: "{h} ho chuka hai, aadhe se zyada! {left} baaki, {pace}. Targets {g}/{gt}. Thoda push karna padega, par ho jaayega.",
        tough: "{h}, {left} baaki. {pace}. Aadha kaam aadhe marks deta hai. Baaki aadha abhi shuru kar.",
        toxic: "Roast report: {h} padhai, {left} pending, targets {g}/{gt}. {pace}. Sharma ji ka beta yeh dekh ke has raha hai. Main bhi thoda."
      },
      low: {
        sweet: "Abhi {h} hua hai, aur {left} baaki. {pace}. Koi baat nahi, din abhi khatam nahi hua. Ek block abhi, aur dekhte hain kaise speed pakadti hai.",
        tough: "{h}. Bas? {left} baaki hain, {pace}. Ab excuses nahi, sirf blocks. Start daba.",
        toxic: "{h}?! Itne mein toh Sharma ji ka beta revision bhi kar leta. {pace}. Targets {g}/{gt}. Rishtedaar abhi se phone karne ki practice kar rahe hain."
      }
    };
    return fill(L[key][tone], st);
  }



  /* ---------- quests, XP and level ---------- */
  function questReply(tone, st) {
    const q = st.quest; if (!q) return fill("Quests ka data nahi mila. Page refresh kar le.", st);
    const open = q.list.filter(x => !x.done && !x.missed && x.kind !== "dare");
    const dare = q.list.find(x => x.kind === "dare");
    const near = open.slice().sort((a, b) => (b.have / b.need) - (a.have / a.need))[0];
    const done = q.list.filter(x => x.done && x.kind !== "dare").length, total = q.list.filter(x => x.kind !== "dare").length;
    const out = [];
    out.push(T(tone, {
      sweet: "Level " + q.lvl + ", " + q.rank + ". " + q.xp + " XP, aur " + q.next + " bas " + q.toNext + " XP door. Aaj +" + q.today + " XP kamaye.",
      tough: "Level " + q.lvl + " (" + q.rank + "). " + q.toNext + " XP aur chahiye " + q.next + " ke liye. Aaj ka haul: +" + q.today + " XP.",
      toxic: "Level " + q.lvl + ", '" + q.rank + "'. Naam toh bada hai. " + q.toNext + " XP baaki hai " + q.next + " tak. Aaj sirf +" + q.today + "? Chal dekhte hain."
    }));
    out.push("Quests: " + done + "/" + total + " done" + (q.clear ? ", full clear ho chuka!" : ".") + " Questions: " + q.qs + "/" + q.qGoal + ".");
    if (near) {
      const left = near.need > 1 ? " (" + Math.floor(near.have * 10) / 10 + "/" + Math.floor(near.need * 10) / 10 + ")" : "";
      const close = near.have / near.need >= 0.5;
      out.push(close ? T(tone, {
        sweet: "Sabse paas wala: \"" + near.t + "\"" + left + ". Pehle woh nipta de, XP aur khushi dono milegi.",
        tough: "Agla target: \"" + near.t + "\"" + left + ". Aadha ho chuka hai. Abhi khatam kar.",
        toxic: "\"" + near.t + "\"" + left + " wait kar raha hai. Itna paas hai ki chhodna bhi sharam ki baat hogi."
      }) : T(tone, {
        sweet: "Agla quest pakad: \"" + near.t + "\"" + left + ". Chhota shuru kar, momentum khud aa jayega. Baaki " + open.length + " quests bhi wahin hain.",
        tough: open.length + " quests pending. Shuru kar \"" + near.t + "\"" + left + " se. Abhi.",
        toxic: open.length + " quests pending aur yahan chat chal rahi hai. \"" + near.t + "\"" + left + " se shuru kar, XP khud nahi aayega."
      }));
    } else if (!q.clear) out.push("Jo baaki hain woh aaj ke liye miss ho gaye. Kal jaldi shuru karna.");
    if (dare && !dare.done) out.push(dare.t.indexOf("hidden") >= 0
      ? T(tone, { sweet: "Aur haan, Agni's dare abhi tak reveal nahi kiya. 2× XP hai, ek baar dekh toh.", tough: "Dare reveal nahi kiya? 2× XP chhod raha hai. Khol.", toxic: "Dare reveal karne se bhi darr lagta hai? 2× XP hai. Himmat dikha." })
      : T(tone, { sweet: "Dare bhi pending hai: \"" + dare.t + "\". 2× XP!", tough: "Dare: \"" + dare.t + "\". Pending. 2× XP.", toxic: "Dare \"" + dare.t + "\" abhi tak pending. Dare tha, suggestion nahi." }));
    return fill(out.join(" "), st);
  }

  /* ---------- missions: reads the real scores and judges the trend ---------- */
  const STOP = new Set(["practice","practise","complete","finish","solve","with","from","karna","karne","questions","question","the","and","mock","test","tests","chapter"]);
  function mentioned(st, t) {
    return (st.missions || []).filter(m => m.t.toLowerCase().split(/[^a-z0-9]+/).some(w => w.length >= 3 && !STOP.has(w) && new RegExp("\b" + w).test(t)));
  }
  function missionReply(tone, st, t) {
    const all = st.missions || [];
    if (!all.length) return T(tone, {
      sweet: "Abhi koi mission bana hi nahi hai, toh analyse kya karun? Neeche 'Missions with a deadline' mein ek daal, jaise '10 MICA passages in 3 days, score out of 10'. Har attempt ke baad score daal, phir main bataunga badh raha hai ya nahi.",
      tough: "Data nahi, toh analysis nahi. Mission bana, deadline daal, har attempt ka score log kar. Phir baat karenge.",
      toxic: "Scores analyse karun? Kaunse? Imaginary wale? Pehle mission bana aur score daal, phir roast bhi karunga aur analysis bhi."
    });
    let pick = mentioned(st, t);
    if (!pick.length) pick = all.filter(m => !m.won).concat(all.filter(m => m.won)).slice(0, 3);
    const out = [];
    out.push(draw("mopen:" + tone, T(tone, {
      sweet: ["Chal, tere numbers dekhte hain.", "Okay, report card khol raha hoon.", "Dekh, maine sab note kiya hai."],
      tough: ["Numbers jhooth nahi bolte. Dekh.", "Seedha data pe aate hain.", "Analysis, bina sugarcoat."],
      toxic: ["Data nikaal raha hoon. Darr mat, thoda sa hi roast hai.", "Chal, scores ki post-mortem karte hain.", "Ruk, calculator nikaalta hoon. Haan, mujhe bhi chahiye."]
    })));
    pick.forEach(m => {
      let line = "\"" + m.t + "\": " + m.done + "/" + m.n + " done";
      if (m.won) line += ", mission complete.";
      else if (m.over) line += ", aur deadline (" + m.due + ") nikal gayi. " + T(tone, { sweet: "Koi baat nahi, aaj khatam kar de.", tough: "Aaj hi khatam kar, koi bahana nahi.", toxic: "Deadline ne wait nahi kiya, tu kyun kar raha hai? Aaj khatam." });
      else line += ", " + m.left + " din bache (" + m.due + " tak), roz " + m.need + " chahiye. " + (m.onPace
        ? T(tone, { sweet: "Pace pe hai, badhiya.", tough: "Pace theek hai. Girne mat dena.", toxic: "Pace pe hai? Shocking, par achha shocking." })
        : T(tone, { sweet: "Thoda peeche hai (aaj raat tak " + m.expect + " hona chahiye), aaj ek extra kar le.", tough: "Peeche hai. Aaj raat tak " + m.expect + " hona chahiye tha. Gap aaj hi bhar.", toxic: "Peeche hai. Aaj raat tak " + m.expect + " hona tha, abhi " + m.done + ". Maths bhi tujhse naraz hai." }));
      out.push(line);
      const sc = m.scores;
      if (!sc.length) { out.push(T(tone, { sweet: "Scores abhi nahi daale. Har attempt ke baad daal, tabhi trend dikhega.", tough: "Score log nahi kiye. Bina score ke 'improve ho raha hoon' sirf feeling hai.", toxic: "Score zero daale hain. Ya toh attempt nahi kiye, ya score chhupa rahe ho. Dono suspicious." })); return; }
      if (sc.length === 1) { out.push("Abhi ek hi score hai (" + sc[0] + "). Yeh baseline hai, agle 2 se trend pata chalega."); return; }
      const shown = sc.length > 8 ? "…" + sc.slice(-8).join(" → ") : sc.join(" → ");
      const d = Math.abs(m.change) + (m.pctScale ? "%" : "");
      out.push("Scores: " + shown + ". Best " + m.best + ", lowest " + m.worst + ", average " + m.mean + ".");
      const V = {
        up: {
          sweet: "Aur haan, yeh grow kar raha hai: pehle " + m.k + " attempts se last " + m.k + " tak " + d + " upar. Jo bhi method chal raha hai, usse mat chhedna. Ab ek kadam aage: timed karke dekh, taaki speed bhi badhe.",
          tough: "Trend upar hai, " + d + " ka jump. Achha. Par ek achha streak trend nahi hota jab tak yeh roz na ho. Ab target rakh: har attempt best (" + m.best + ") ke paas.",
          toxic: "Growth dikh raha hai, " + d + " upar. Main roast taiyaar karke aaya tha, waste ho gaya. Chal, isi raftaar mein best (" + m.best + ") ko todo."
        },
        flat: {
          sweet: "Score kaafi steady hai, par badh nahi raha (" + d + " ka hi fark). Matlab ab method badalne ka time hai: har galat jawab ka reason likh (padhna miss hua, option trap, ya time), aur agla attempt usi pe focus kar.",
          tough: "Flat hai. Same tareeka, same score. Ab har attempt ke baad 10 minute galtiyon pe laga, warna 10 aur attempts bhi yahi number denge.",
          toxic: "Graph itna flat hai ki uspe chai rakh ke pee sakte hain. " + d + " ka fark? Kuch toh badal: timing, approach, ya kam se kam neend."
        },
        down: {
          sweet: "Thoda neeche aaya hai (" + d + "), aur yeh normal hai jab thakan ho ya mushkil set aaye. Check kar: neend poori thi? Jaldi-jaldi kiya? Last 2 ki galtiyan dekh, pattern mil jayega. Best " + m.best + " tu kar chuka hai, matlab wapas wahan ja sakta hai.",
          tough: "Score gir raha hai, " + d + " neeche. Ignore mat kar. Abhi ruk, last attempts ki galtiyan analyse kar, aur agla attempt tab tak mat kar jab tak reason na mile.",
          toxic: "Graph neeche ja raha hai, " + d + ". Stock market hota toh log bech dete. Par yeh tera dimaag hai, isko recover karna hai: galtiyan dekh, neend le, phir attempt."
        }
      };
      out.push(T(tone, V[m.verdict] || V.flat));
    });
    if (all.length > pick.length) out.push("(" + (all.length - pick.length) + " aur mission bhi hain, naam leke puch toh unka bhi bataunga.)");
    return fill(out.join(" "), st);
  }

  /* ---------- follow-ups ---------- */
  const RE_MORE = /^\s*(aur|or|more|phir|fir|then|aage|kaise|how|explain|samjha|detail|elaborate|matlab|means)\b/;
  const RE_YES = /^\s*(haan|ha|han|yes|yep|ok|okay|theek|thik|chal|done|sure|accha|acha|hmm+)\b/;
  const RE_NO = /^\s*(nahi|nhi|na|no|nope|mat|nah)\b/;
  let last = null;

  function followUp(kind, tone, st) {
    const t = last && TOPICS.find(x => x.id === last);
    if (kind === "more" && t) {
      if (t.plan) return planReply(tone, st, "");
      if (t.progress) return progressReply(tone, st);
      if (t.missions) return missionReply(tone, st, "");
      if (t.quests) return questReply(tone, st);
      const pool = (t.more && t.more[tone]) ? t.more[tone].concat(t.body[tone]) : (t.body ? t.body[tone] : t.all);
      return fill(draw(t.id + ":more:" + tone, pool), st);
    }
    if (kind === "yes") return fill(draw("yes:" + tone, T(tone, {
      sweet: ["Yay! Chal, Start daba, main timer pe nazar rakhunga. Block khatam hone pe milte hain.", "Badhiya. Ek ek step. Start daba aur mujhe block ke baad bata kaisa gaya."],
      tough: ["Accha. Toh Start dabao. Abhi. Baat baad mein.", "Theek. Ab {focus} minute koi chat nahi."],
      toxic: ["Haan bola hai, ab haan karke dikha. Start button wahi upar hai, shayad pehchaanta hoga.", "Okay bolna aasaan hai. Chal dekhte hain."]
    })), st);
    if (kind === "no") return fill(draw("no:" + tone, T(tone, {
      sweet: ["Koi baat nahi. Bata kya problem hai, saath mein solve karte hain. Thakan hai, darr hai, ya samajh nahi aa raha?", "Theek hai, force nahi karunga. Par bas 10 minute try karke dekh? Agar phir bhi na ho, toh baat karte hain."],
      tough: ["Nahi? Toh kab? Kal? Kal bhi yahi bolega. Abhi shuru kar.", "Nahi ka option exam mein nahi milega. Chal."],
      toxic: ["Nahi? Wow. Rishtedaaron ko bhi yahi jawab dena, 'nahi, padha nahi.'", "Nahi bolna aasaan hai. Result mein bhi yahi aayega phir."]
    })), st);
    return null;
  }

  /* ---------- main ---------- */
  window.AgniBrain = {
    reply(text, tone, stIn) {
      const raw = (text || "").trim();
      const t = raw.toLowerCase();
      const now = Date.now();
      const st = Object.assign({ now, part: partOfDay(new Date(now).getHours()) }, stIn);
      st.tank = Math.max(0, Math.round(((parseInt(st.days, 10) || 1) - 1) * 12 + (st.leftMs || 0) / 3600e3));

      // short follow-ups continue the last topic
      if (t.length < 25) {
        const kind = RE_MORE.test(t) ? "more" : RE_YES.test(t) ? "yes" : RE_NO.test(t) ? "no" : null;
        const f = kind && followUp(kind, tone, st);
        if (f) return f;
      }

      const named = mentioned(st, t).length > 0;
      const hits = TOPICS.filter(x => x.missions ? (named || (x.re.test(t) && ((st.missions || []).length || /(mission|score|analy[sz])/.test(t)))) : x.re.test(t)).sort((a, b) => b.pri - a.pri);
      const topic = hits[0];
      if (!topic) {
        last = null;
        const isQ = /\?|^(what|why|how|kya|kaise|kyun|kab|kaun|explain)/.test(t);
        const fallback = T(tone, isQ ? {
          sweet: [
            "Achha sawaal hai, par main abhi offline brain pe chal raha hoon, toh concept wale sawaal ka sahi jawab nahi de paunga. Iske liye 'Connect a free AI' mein Gemini jod de. Tab tak yeh sawaal apni doubt list mein likh le aur aage badh. Aaj {h} ho chuka hai, {left} baaki, doubt ke chakkar mein flow mat todna.",
            "Iska seedha jawab mere offline dimaag mein nahi hai, sorry. Book ya notes mein dekh, ya upar se Gemini connect kar le. Aur agar yeh padhai ka nahi, dil ka sawaal hai, toh bata, wahan main kaafi achha hoon."
          ],
          tough: [
            "Offline hoon. Concept ke sawaal Gemini se puch, ya book se. Doubt likh, aage badh. {left} baaki hain, ek doubt pe atak ke ghanta mat ganwa.",
            "Iska jawab book mein hai, mujhmein nahi. Dhoondh, samajh, aage badh. {pace}."
          ],
          toxic: [
            "Wah, sawaal. Main offline hoon, Google nahi. Par ek sawaal mera bhi: {left} baaki kyun hain? Doubt list mein likh aur padh.",
            "Itna curious dimaag padhai pe lagta toh {h} ki jagah 12 hote. Concept ke liye Gemini jod le, roast ke liye main hoon."
          ]
        } : {
          sweet: [
            "Main sun raha hoon. Aaj ka status: {h} done, {left} baaki, {pace}. Bata kya chahiye: thoda hype, ek plan, darr ki baat, ya phone se bachne ka tareeka? Ya bas 'hype' likh de, main sambhal lunga.",
            "Jo bhi chal raha hai, use akele nahi jhelna. Aaj {h} ho chuka hai, aur yeh kaafi hai shuru ke liye. Ek chhota block karte hain, phir baat karte hain? 'plan' likh, main abhi ka schedule bana deta hoon.",
            "Ek baat yaad rakh: {days} din baad sab ek din lagega. Aaj ka ek ghanta us din ka ek mark ho sakta hai. Bol, kis cheez mein help karun: focus, neend, revision, ya mock?"
          ],
          tough: [
            "Seedha bol, kya chahiye: plan, hype, ya daant? {left} baaki hain, toh lambi kahani baad mein.",
            "{pace}. Abhi sabse zaroori cheez yahi hai. 'plan' likh aur main agla schedule de deta hoon, ya seedha Start daba.",
            "Baatein baad mein, ghante abhi. {left} baaki. Kya atka hai, ek line mein bol."
          ],
          toxic: [
            "Kya? Main samjha nahi, aur shayad tu bhi nahi. {pace}. Isse zyada clear kuch nahi hai abhi.",
            "Interesting message. Itna creative dimaag padhai mein lagta toh {h} ki jagah 12 hote. 'roast' ya 'hype' likh, dono ready hain.",
            "Main confused hoon, par timer nahi hai: {h}. Woh clear hai. Ab tu bhi ho ja."
          ]
        });
        return fill(draw("fallback:" + (isQ ? "q:" : "") + tone, fallback), st);
      }
      last = topic.id;

      if (topic.all) return fill(draw(topic.id, topic.all), st);
      if (topic.plan) return planReply(tone, st, t);
      if (topic.progress) return progressReply(tone, st);
      if (topic.missions) return missionReply(tone, st, t);
      if (topic.quests) return questReply(tone, st);

      let body = draw(topic.id + ":" + tone, topic.body[tone] || topic.body.sweet);
      // if a second topic was mentioned too, add one line about it
      const second = hits.find(x => x !== topic && x.body && !x.bare && x.pri < 90);
      if (second && chance(0.6)) {
        const s = draw(second.id + ":" + tone, second.body[tone] || second.body.sweet).split(/(?<=[.?!])\s+/)[0];
        body += " Aur haan, " + s.charAt(0).toLowerCase() + s.slice(1);
      }
      if (topic.bare || topic.id === "health") return fill(body, st);  // no roasting closer when they feel unwell

      const parts = [];
      if (chance(0.75)) parts.push(draw("open:" + tone, OPEN[tone]));
      parts.push(body);
      if (chance(0.8)) parts.push(draw("close:" + tone, CLOSE[tone]));
      return fill(parts.join(" "), st);
    }
  };
})();
