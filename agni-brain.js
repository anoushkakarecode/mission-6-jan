/* Agni's offline brain: keyword-matched replies in three tones. No internet, no API, no cost.
   Placeholders: {h} studied today, {left} left to 12h, {pace} pace text, {days} days to exam,
   {g} targets done, {gt} targets total, {subj} current subject, {next} next block length. */
(function () {
  const R = [
    {
      id: "distress",
      re: /(suicid|kill myself|marna hai|mar jaun|mar jau|jeena nahi|jeene ka mann nahi|end it all|self harm|khud ko hurt|hopeless|depress|panic attack|can'?t breathe|saans nahi)/,
      all: [
        "Ruk. Exam se pehle tu hai, aur tu zyada important hai. Abhi kisi apne se baat kar: dost, family, koi bhi. Tele-MANAS 14416 pe bhi call kar sakte hain, free hai aur 24x7 hai. Padhai baad mein, pehle tu theek ho."
      ]
    },
    {
      id: "fear",
      re: /(darr|dar lag|scared|anxious|anxiety|tension|nervous|fail ho|fail hoga|nahi hoga|nahi ho payega|won'?t make it|can'?t do (it|this)|confidence nahi|stress)/,
      sweet: [
        "Darr lagna normal hai, iska matlab tujhe fark padta hai. Aaj {h} padh chuke hain, {days} din baaki hain. Ek chapter at a time. Tujhse hoga.",
        "Exam poora ek saath nahi aata, ek ek question aata hai. Waise hi padhai bhi: bas agla ek block. Main saath hoon."
      ],
      tough: [
        "Darr ka ilaaj padhai hai, sochna nahi. {days} din bahut hain agar aaj se roz 12 ho. Start daba.",
        "Tension lene se syllabus kam nahi hota. Ek topic utha, khatam kar. Confidence wahi se aayega."
      ],
      toxic: [
        "Darr toh mujhe bhi lag raha hai, tera pace dekh ke. Mazaak tha. {days} din hain, abhi bhi poora game baaki hai. Utha book.",
        "Fail hone ka darr hai aur phir bhi chat ho rahi hai? Darr ko timer pe nikaal, yahan nahi."
      ]
    },
    {
      id: "motivation",
      re: /(motivat|mann nahi|man nahi|mood nahi|lazy|aalas|alas|bore|nahi padhna|padhne ka mann|energy nahi|demotivat)/,
      sweet: [
        "Motivation roz nahi aata, aur woh theek hai. Bas 25 minute ke liye baith ja. Shuru karne ke baad mann apne aap aa jata hai.",
        "Aaj {h} ho chuka hai. Yeh chhota nahi hai. Ek block aur, phir khud ko ek chai treat de."
      ],
      tough: [
        "Apni life se nikalna hai ya aise hi lifetime below avg logo ke beech khud ko best samajhna hai? Mann ka wait mat kar. Start daba.",
        "Motivation nahi aayega. Discipline lekar aa. {left} baaki hain aaj ke."
      ],
      toxic: [
        "Mann nahi kar raha? Result ke din rishtedaaron ka bhi mann nahi karega chup rehne ka.",
        "Aalas ka bhi syllabus hota toh topper ban jaate. {left} baaki hain. Chal."
      ]
    },
    {
      id: "phone",
      re: /(phone|insta|reel|youtube|\byt\b|scroll|whatsapp|snap|social media|twitter|\bx\b app|netflix)/,
      sweet: [
        "Phone ko doosre kamre mein rakh de, sirf ek block ke liye. Baad mein jitna dekhna hai dekh lena, promise.",
        "Reels 6 Jan ke baad bhi wahin rahengi. Tera yeh ghanta wapas nahi aayega."
      ],
      tough: [
        "Phone utha ke kya milega? Do minute ki khushi, do saal ka pachtawa. Rakh usse.",
        "10 minute phone kabhi 10 minute nahi hota. Nahi. Padh."
      ],
      toxic: [
        "Itna scroll kiya hai, thumb ka selection pakka hai. Tera abhi bhi pending hai.",
        "Algorithm ko tera exam date nahi pata. Mujhe pata hai: {days} din. Phone neeche."
      ]
    },
    {
      id: "sleep",
      re: /(neend|sleep|so ja|soja|sona hai|tired|thak|nap|aankh band|sleepy)/,
      sweet: [
        "Thakan real hai. Agar raat hai toh so ja, kal fresh dimaag zyada kaam karega. Din hai toh 15-20 minute ka power nap, alarm laga ke.",
        "Paani pi, chehra dho, 2 minute walk kar. Phir dekh, neend aadhi gayab."
      ],
      tough: [
        "Raat ko 7 ghante so, din mein nahi. Abhi muh dho aur wapas baith.",
        "Thakna allowed hai, rukna nahi. 20 minute nap, alarm ke saath. Uske baad koi excuse nahi."
      ],
      toxic: [
        "Bistar dushman hai aur usse gale lagaya ja raha hai. 20 minute ka alarm laga, warna 3 ghante gaye.",
        "Neend exam ke baad. Abhi muh pe thanda paani maar."
      ]
    },
    {
      id: "break",
      re: /(break|rest|chill|aaram|thoda ruk|ruk ja|pause)/,
      sweet: [
        "Break zaroori hai. Pomodoro on rakh, woh khud bata dega kab. Break mein screen se door rehna.",
        "Le le break, yeh mehnat break deserve karti hai. Bas timer ke hisaab se wapas aana."
      ],
      tough: [
        "Break tab jab block khatam ho. Abhi kitna hua block? Wahi khatam kar pehle.",
        "Break le, par timer ke saath. Breaks ka bhi hisaab hota hai."
      ],
      toxic: [
        "Break pe break. Exam bhi break mein de dena.",
        "Pichla break kab khatam hua tha? Haan, wahi to."
      ]
    },
    {
      id: "plan",
      re: /(plan|schedule|timetable|time table|kya padhu|kya padhna|what should i (study|do)|next \d+ ?(hours?|hrs?|ghante)|routine)/,
      plan: true
    },
    {
      id: "progress",
      re: /(roast|progress|kitna hua|kitna padha|status|how am i doing|report|stats|pace)/,
      sweet: [
        "Aaj {h} ho gaya, {left} baaki. {pace}. Targets {g}/{gt}. Accha chal raha hai, bas rukna mat.",
        "{h} done. Yeh bhi progress hai. {days} din baaki, aur har din count hota hai."
      ],
      tough: [
        "Report: {h} padha, {left} baaki. {pace}. Targets {g}/{gt}. Kaafi nahi hai jab tak 12 nahi hote.",
        "{pace}. {left} abhi bhi baaki. Kam baat, zyada padhai."
      ],
      toxic: [
        "Roast report: {h} padhai, {left} pending, targets {g}/{gt}. {pace}. Sharma ji ka beta yeh dekh ke has raha hai.",
        "{h}? Itne mein toh Sharma ji ka beta revision bhi kar leta. {left} baaki hain, chal."
      ]
    },
    {
      id: "done",
      re: /(ho gaya|done|khatam|finished|complete|12 hours|12 ghante)/,
      sweet: [
        "Waah! Agar sach mein ho gaya toh proud of you. Timer mein log kar de taaki calendar bhi khush ho jaye.",
        "Itna kiya hai toh khud ko shabaashi de. Aur kal ke targets abhi likh le."
      ],
      tough: [
        "Accha. Timer kehta hai {h}. Proof wahi hai. Agla kya hai?",
        "Done ka matlab revision bhi done? Nahi? Toh done nahi hai."
      ],
      toxic: [
        "Done? Timer pe toh {h} dikh raha hai. Ya timer jhooth bol raha hai?",
        "Khatam? Syllabus ne abhi mana nahi kiya hai."
      ]
    },
    {
      id: "food",
      re: /(bhook|bhuk|hungry|khana|food|chai|coffee|snack|maggi)/,
      sweet: [
        "Kha le kuch, khaali pet padhai nahi hoti. Halka khana, phir wapas. Chai ke saath agla chapter.",
        "Paani bhi pi lena. Dimaag ko fuel chahiye."
      ],
      tough: [
        "15 minute. Khana, paani, wapas. Phone saath nahi le jaana.",
        "Kha le, par table pe nahi baithna hai khaane ke baad aadha ghanta. Seedha wapas."
      ],
      toxic: [
        "Maggi 2 minute ki hoti hai. Tera 'khana' 45 minute ka kyu hota hai?",
        "Chai bana, chapter padh. Dono ek saath ho sakte hain, try kar."
      ]
    },
    {
      id: "outside",
      re: /(friend|dost|party|movie|match|cricket|game|bgmi|valorant|pubg|outing|bahar ja)/,
      sweet: [
        "Dost exam ke baad bhi rahenge, aur tab party zyada mazedaar hogi. Abhi thoda focus.",
        "Ek chhota sa reward rakh le: aaj 12 hue toh weekend pe 1 ghanta game. Deal?"
      ],
      tough: [
        "Party 6 Jan ke baad. Abhi tera match syllabus se hai.",
        "Jo dost sach mein dost hain, woh samjhenge. Baaki ka wait mat kar."
      ],
      toxic: [
        "Game mein rank chahiye ya exam mein? Ek hi choose kar sakte hain.",
        "Dosto ko bol, result ke din party teri taraf se. Agar padhai hui toh."
      ]
    },
    {
      id: "hi",
      re: /^(hi+|hello|hey|yo|namaste|hola|sup|kya haal)\b/,
      sweet: ["Hey! Aaj {h} ho chuka hai. Bata, kya chahiye: hype, plan, ya bas thoda pyaar?"],
      tough: ["Haan bol. Jaldi bol, {left} baaki hain."],
      toxic: ["Oh, aa gaye. Padhai se bhaag ke ya padhai karke?"]
    },
    {
      id: "thanks",
      re: /(thank|thanks|thx|shukriya|\bty\b|love you)/,
      sweet: ["Anytime. Ab ja, aur kal subah ka pehla block miss mat karna."],
      tough: ["Thanks baad mein. Result pe bolna."],
      toxic: ["Thanks se marks nahi milte. Ja padh."]
    }
  ];

  function fill(s, st) {
    return s.replace(/\{(\w+)\}/g, (_, k) => (st[k] !== undefined ? st[k] : ""));
  }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }

  function plan(tone, st) {
    const leftMin = st.leftMs / 60000;
    if (leftMin <= 0) return tone === "toxic" ? "12 ho gaye aaj ke. Ab plan yeh hai: kal ke targets likh, aur so ja. Haan, sach mein." : "Aaj ke 12 done. Plan: kal ke 3-5 targets likh le aur time pe so ja.";
    const f = st.focus, b = st.brk;
    const blocks = Math.max(1, Math.round(leftMin / (f + b)));
    const subs = st.subjects.length ? st.subjects : ["Theory", "Practice", "Revision"];
    const lines = [];
    for (let i = 0; i < Math.min(blocks, 6); i++) lines.push("Block " + (i + 1) + ": " + subs[i % subs.length] + " (" + f + " min)");
    const head = tone === "sweet" ? "Chal, plan banate hain. " : tone === "tough" ? "Plan. Follow karna, discuss nahi. " : "Plan bana diya, ab isko bhi skip karke dikha. ";
    return head + "Aaj " + st.left + " baaki hain, matlab lagbhag " + blocks + " blocks of " + f + " min with " + b + " min breaks:\n" + lines.join("\n") + (blocks > 6 ? "\n...aur aise hi aage." : "") + "\nHar block ke end mein 3 line ka summary likh.";
  }

  window.AgniBrain = {
    reply(text, tone, st) {
      const t = (text || "").toLowerCase();
      for (const r of R) {
        if (!r.re.test(t)) continue;
        if (r.all) return fill(pickOne(r.all), st);
        if (r.plan) return plan(tone, st);
        return fill(pickOne(r[tone] || r.sweet), st);
      }
      const nudge = { sweet: "Aaj {h} ho gaya hai, {left} baaki. Chal, agla block?", tough: "{left} baaki hain aaj ke. Baatein kam, padhai zyada.", toxic: "{pace}. Aur hum chat kar rahe hain. Wah." };
      return fill(nudge[tone], st);
    }
  };
})();
