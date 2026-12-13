/* =========================================================
   Mr. Paul AI — floating assistant
   One self-contained file: add <script src="mrpaul-ai.js" defer></script>
   to any page and the widget appears.

   It works straight away on GitHub Pages with a built-in
   knowledge base (no API key, no cost).

   OPTIONAL — live AI answers:
   Deploy the worker in /ai-worker (see its README), then set the
   endpoint below. If the endpoint fails, the bot quietly falls
   back to the built-in answers.
========================================================= */
(() => {
  "use strict";

  const CONFIG = {
    name: "Mr. Paul AI",
    avatar: "assets/avatar.webp", // Mr. Paul's face
    whatsapp: "256759438124",
    phone: "+256759438124",   // number visitors call directly (change it if you use another line for calls)
    callAfterMin: 15,         // suggest calling if WhatsApp has no reply after this many minutes
    email: "ssekanaabipaul256@gmail.com",
    endpoint: "", // e.g. "https://mrpaul-ai.<your-subdomain>.workers.dev"
    greetDelayMs: 6000 // little "need help?" bubble appears after this
  };

  const wa = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const inAcademy = /academy\.html/i.test(location.pathname);
  const home = inAcademy ? "index.html" : "";

  /* ---------------- Knowledge base ---------------- */
  // Each intent: keywords (any match scores), answer (HTML), quick replies.
  const KB = [
    {
      id: "greet",
      keys: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening", "greetings", "hallo", "oli otya", "gyebale"],
      answer: () => `Hello! 👋 I'm <b>Mr. Paul AI</b>, Mr. Paul's digital assistant. I can tell you about his services, projects, the ICT Academy and holiday work, or connect you to him on WhatsApp.<br><br>What can I help you with today?`,
      chips: ["Services", "Get a quote", "Holiday work", "About Mr. Paul"]
    },
    {
      id: "services",
      keys: ["service", "services", "offer", "what do you do", "help with", "can you do", "work with", "hire"],
      answer: () => `Here's what Mr. Paul offers 👇
        <ul>
          <li>🌐 <b>School &amp; business websites</b> (mobile-friendly, hosting set up)</li>
          <li>📊 <b>Report card systems</b> (marks, grades, positions, printing)</li>
          <li>🎓 <b>ICT training &amp; boot camps</b> for students, teachers and staff</li>
          <li>📶 <b>Networks &amp; Wi-Fi setup</b> plus IT support</li>
          <li>🎥 <b>Event livestreaming</b> (school, church, sports)</li>
          <li>🎨 <b>Graphic design</b> (posters, logos, banners)</li>
        </ul>Which one interests you?`,
      chips: ["Websites", "Report cards", "Training", "Networks", "Livestreaming", "Design"]
    },
    {
      id: "website",
      keys: ["website", "web site", "web design", "webpage", "site", "web developer", "hosting", "domain"],
      answer: () => `Mr. Paul builds <b>modern, mobile-friendly websites</b> for schools and businesses: news, admissions, galleries, contact pages, and hosting set up for you.<br><br>See his live school sites:
        <ul><li><a href="https://holyfamilyss.github.io" target="_blank" rel="noopener">Holy Family S.S. ↗</a></li>
        <li><a href="https://staustinhighschool.github.io/" target="_blank" rel="noopener">St. Austin's High School ↗</a></li></ul>`,
      cta: ["Request a website quote", "Hello Mr. Paul, I'd like a quote for a website."],
      chips: ["Pricing", "Projects", "Report cards"]
    },
    {
      id: "reportcard",
      keys: ["report card", "reportcard", "report cards", "marks", "grading", "results", "school management", "position", "termly report"],
      answer: () => `The <b>School Report Card System</b> automates marks entry, grading, class positions and printing of report cards, saving teachers many hours every term. It's already in use in schools.<br><br>▶ <a href="https://youtu.be/sLqU85XLha0" target="_blank" rel="noopener">Watch the demo video</a>`,
      cta: ["Request a free demo", "Hello Mr. Paul, I'm interested in your report card system."],
      chips: ["Pricing", "Websites", "Training"]
    },
    {
      id: "training",
      keys: ["training", "train", "boot camp", "bootcamp", "workshop", "teach", "lesson", "course", "class", "coding", "internet safety", "staff training"],
      answer: () => `Mr. Paul runs <b>practical ICT training</b>: computer skills, MS Office, coding and internet safety for students, teachers and staff. Sessions can be held at your school or organisation, and as holiday boot camps.<br><br>He has taught both the <b>national and Cambridge</b> curricula.`,
      cta: ["Book a training session", "Hello Mr. Paul, I'd like to book ICT training."],
      chips: ["ICT Academy", "Holiday work", "Pricing"]
    },
    {
      id: "network",
      keys: ["network", "wifi", "wi-fi", "router", "switch", "lan", "internet", "cabling", "it support", "repair", "computer problem", "server", "maintenance"],
      answer: () => `Mr. Paul designs and installs <b>LAN and Wi-Fi networks</b>: routers, switches and access points, plus ongoing IT support and maintenance. He manages a full school network infrastructure day to day.`,
      cta: ["Request a network quote", "Hello Mr. Paul, I need help with a network or Wi-Fi setup."],
      chips: ["Pricing", "Services"]
    },
    {
      id: "livestream",
      keys: ["livestream", "live stream", "stream", "streaming", "youtube", "broadcast", "event", "church", "gala", "graduation", "mass", "wedding"],
      answer: () => `Mr. Paul livestreams <b>school events, church services and sports galas</b> on YouTube.<br><br>▶ <a href="https://www.youtube.com/@Paul_Ssekanaabi/streams" target="_blank" rel="noopener">Watch past streams</a>`,
      cta: ["Book your event", "Hello Mr. Paul, I'd like to book a livestream."],
      chips: ["Pricing", "Design"]
    },
    {
      id: "design",
      keys: ["design", "graphic", "poster", "logo", "banner", "flyer", "brand", "social media graphic", "artwork"],
      answer: () => `Mr. Paul designs <b>posters, logos, banners and social media graphics</b>. The livestream posters and the ICT Academy banner on this site are his own work. 🎨`,
      cta: ["Request a design", "Hello Mr. Paul, I need a graphic design."],
      chips: ["Pricing", "Projects"]
    },
    {
      id: "pricing",
      keys: ["price", "pricing", "cost", "how much", "charge", "fee", "fees", "quote", "budget", "rate", "affordable", "cheap", "payment", "pay"],
      answer: () => `Every project is different, so Mr. Paul gives a <b>quick, free quote</b> based on what you need, such as the number of pages, the number of students, or the size of the event.<br><br>Send a short description on WhatsApp and he'll reply with a price. 💬`,
      cta: ["Get my free quote", "Hello Mr. Paul, I'd like a quote. Here is what I need: "],
      chips: ["Services", "Contact"]
    },
    {
      id: "contact",
      keys: ["contact", "whatsapp", "phone", "call", "number", "email", "reach", "talk to", "speak", "message", "hire me", "location", "where"],
      answer: () => `You can reach Mr. Paul directly:
        <ul>
          <li>💬 WhatsApp: <a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">+${CONFIG.whatsapp}</a></li>
          <li>📞 Call: <a href="tel:${CONFIG.phone}">${CONFIG.phone}</a></li>
          <li>✉️ Email: <a href="mailto:${CONFIG.email}">${CONFIG.email}</a></li>
          <li>▶ YouTube: <a href="https://youtube.com/@Paul_Ssekanaabi" target="_blank" rel="noopener">@Paul_Ssekanaabi</a></li>
          <li>𝕏 X: <a href="https://x.com/Paul_Ssekanaabi" target="_blank" rel="noopener">@Paul_Ssekanaabi</a></li>
        </ul>He's based in Uganda 🇺🇬.`,
      cta: ["Chat on WhatsApp now", "Hello Mr. Paul, I found you through your website."],
      chips: ["Services", "Get a quote"]
    },
    {
      id: "about",
      keys: ["who is", "about", "about him", "ssekanaabi", "yourself", "background", "experience", "qualification", "qualifications", "teacher", "director of studies"],
      answer: () => `<b>Paul Ssekanaabi</b>, widely known as <b>Mr. Paul 🇺🇬</b>, is an ICT educator, web developer and digital creator from Uganda.
        <ul>
          <li>📚 Teaches ICT in the <b>Cambridge curriculum</b> (Computing and IGCSE) and the <b>National curriculum</b></li>
          <li>🏫 Has served as <b>Director of Studies</b> and class teacher</li>
          <li>💻 Builds websites, school systems and networks</li>
        </ul>His mission: <i>to inspire, educate and empower people through technology.</i>`,
      chips: ["Services", "Projects", "Contact"]
    },
    {
      id: "projects",
      keys: ["project", "projects", "portfolio", "work", "examples", "samples", "previous", "clients", "built"],
      answer: () => `Some of Mr. Paul's projects:
        <ul>
          <li>🌐 Holy Family S.S. &amp; St. Austin's High School websites</li>
          <li>📊 School Report Card System (in use)</li>
          <li>🎓 ICT Extension Programme &amp; Holiday Boot Camp</li>
          <li>📶 School network infrastructure &amp; ICT management</li>
          <li>🗳️ Online student voting system</li>
          <li>🎥 Mr. Paul 🇺🇬 livestreaming brand</li>
        </ul>${inAcademy ? `<a href="${home}#projects">See them all on the home page →</a>` : `<a href="#projects">Jump to Projects →</a>`}`,
      chips: ["Websites", "Report cards", "Livestreaming"]
    },
    {
      id: "holiday",
      priority: 1,
      keys: ["holiday", "holiday work", "assignment", "homework", "pdf", "download", "senior", "student", "revision", "answers", "answer", "marking guide", "materials", "resources", "worksheet", "worksheets", "primary", "p1", "p2", "p3", "p4", "p5", "p6", "p7", "s1", "s2", "s3", "s4", "s5", "s6", "year"],
      answer: q => holidayAnswer(q),
      chips: ["Cambridge Year 1–11", "Uganda Primary", "Uganda Secondary", "How answers work"]
    },
    {
      id: "academy",
      keys: ["academy", "ict academy", "learn", "study guide", "word", "excel", "powerpoint", "access", "wordpress", "html", "php", "mysql", "vba", "enroll", "enrol", "join"],
      answer: () => `<b>Mr. Paul ICT Academy</b>: <i>Learn · Practice · Succeed</i>.<br>Free holiday work for <b>Cambridge Year 1–11</b>, <b>Uganda P1–P7</b> and <b>S1–S6</b>.<br><br>Courses include MS Word, Excel (with VBA &amp; Mail Merge), PowerPoint, Access, HTML &amp; CSS, WordPress, PHP &amp; MySQL, AI assistants and graphic design.<br><br><a href="${inAcademy ? "#" : "academy.html"}">Open the Academy →</a>`,
      cta: ["Ask about joining", "Hello Mr. Paul, I'd like to join Mr. Paul ICT Academy."],
      chips: ["Holiday work", "Training", "Pricing"]
    },
    {
      id: "curriculum",
      priority: 2,
      keys: ["cambridge", "igcse", "computing", "computer science", "curriculum", "national curriculum", "uneb", "syllabus", "o level", "a level", "lessons", "tutor", "tuition", "coaching", "exam", "exams"],
      answer: () => `Mr. Paul teaches ICT in <b>both</b> major curricula 🎓
        <ul>
          <li>🎓 <b>Cambridge</b>: Computing and IGCSE</li>
          <li>🇺🇬 <b>National curriculum</b></li>
        </ul>That means he can support learners and schools on either path, with practical lessons, revision support and holiday boot camps. Tell him the learner's class and curriculum, and he'll suggest the best option.`,
      cta: ["Ask about lessons", "Hello Mr. Paul, I'm interested in ICT lessons. Curriculum: ... Class: ..."],
      chips: ["Holiday work", "ICT Academy", "Training"]
    },
    {
      id: "unavailable",
      priority: 20,
      keys: ["not online", "offline", "not replying", "no reply", "not reply", "t reply", "t replied", "t respond", "t answer", "not responding", "no response", "not answering", "not picking", "taking long", "taking longer", "too long", "long time", "still waiting", "waiting", "delay", "delayed", "busy", "unavailable", "not available", "on his behalf", "help me instead", "ignored", "ignoring", "left on read", "blue ticks", "not active"],
      answer: () => unavailableAnswer(),
      chips: ["Call Mr. Paul", "Leave my details", "See demos", "Services"]
    },
    {
      id: "call",
      priority: 2,
      keys: ["call", "call him", "call mr paul", "phone call", "ring", "dial", "talk on phone", "phone number", "his number"],
      answer: () => `📞 You can call Mr. Paul directly on <b>${CONFIG.phone}</b>.
        <div class="mpai-actions">${callBtn()}${smsBtn("Hello Mr. Paul, I found you on your website. Please call me back when you're free. My name is ")}</div>
        If he doesn't pick up, he's most likely in a lesson or with a client. Send a quick SMS or WhatsApp with your name and what you need, and he'll get back to you as soon as he's free. 🙏`,
      chips: ["Leave my details", "Services", "See demos"]
    },
    {
      id: "brief",
      priority: 3,
      keys: ["leave my details", "leave details", "my details", "leave a message", "take a message", "message for him", "pass a message", "tell him"],
      answer: () => { state.awaitingBrief = true; return `Great idea! 🙌 In <b>one message</b>, tell me:
        <ul><li>👤 Your name (and school or business)</li><li>🧩 What you need, for example a website, report cards, training or Wi-Fi</li><li>⏰ The best time to reach you</li></ul>
        I'll turn it into a clear message so Mr. Paul can respond with everything he needs.`; },
      chips: []
    },
    {
      id: "demos",
      keys: ["demo", "demos", "see demos", "video", "videos", "sample", "show me", "live site", "example"],
      answer: () => `Here are Mr. Paul's live demos and examples 👇
        ${linksHtml(DEMO_LINKS.map(d => ({ d })), "")}`,
      chips: ["Report cards", "Websites", "Get a quote"]
    },
    {
      id: "ai",
      keys: ["are you ai", "are you real", "are you human", "robot", "bot", "chatgpt", "who are you", "what are you"],
      answer: () => `I'm <b>Mr. Paul AI</b> 🤖, a digital assistant on Mr. Paul's website. I answer common questions instantly, day or night. For anything specific, I'll connect you to the real Mr. Paul on WhatsApp.`,
      chips: ["Services", "Contact"]
    },
    {
      id: "thanks",
      keys: ["thank", "thanks", "thank you", "webale", "great", "awesome", "nice", "cool", "ok", "okay", "bye", "goodbye"],
      answer: () => `You're most welcome! 🤝 Thank you for visiting. If you need anything else, I'm right here.`,
      chips: ["Get a quote", "Contact"]
    }
  ];
  // chip label -> what the user "said"
  const CHIP_MAP = {
    "Websites": "website", "Report cards": "report card", "Training": "training", "Networks": "network",
    "Livestreaming": "livestream", "Design": "graphic design", "Get a quote": "quote", "Pricing": "price",
    "About Mr. Paul": "who is mr paul", "ICT Academy": "academy", "Holiday work": "holiday work",
    "Call Mr. Paul": "call mr paul", "Leave my details": "leave my details", "See demos": "see demos",
    "Contact": "contact", "Services": "services", "Projects": "projects",
    "Cambridge Year 1–11": "cambridge holiday work", "Uganda Primary": "uganda primary holiday work",
    "Uganda Secondary": "uganda secondary holiday work", "How answers work": "holiday answers price"
  };

  const norm = s => s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

  function match(text) {
    const t = ` ${norm(text)} `;
    if (classRef(text)) return KB.find(k => k.id === "holiday");
    let best = null, bestScore = 0;
    for (const intent of KB) {
      let score = 0;
      for (const k of intent.keys) {
        if (t.includes(` ${k} `)) score += 2 + k.split(" ").length;      // whole word / phrase
        else if (k.length > 4 && t.includes(k)) score += 1;                // partial (e.g. "websites")
      }
      // greetings/thanks only win when nothing more specific matched
      if ((intent.id === "greet" || intent.id === "thanks") && score) score = 1;
      if (score && intent.priority) score += intent.priority;
      if (score > bestScore) { bestScore = score; best = intent; }
    }
    return best;
  }

  /* ---------- holiday work: every class of every curriculum ---------- */
  const ACADEMY = inAcademy ? "" : "academy.html";
  const WORDNUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11 };
  // finds "Year 5", "Y5", "grade 5", "P3", "Primary 3", "primary three", "S2", "Senior 2", "senior two"
  function classRef(text) {
    const t = norm(text).replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven)\b/g, w => WORDNUM[w]);
    let m;
    if ((m = t.match(/\b(?:(?:year|yr|grade|stage)\s?|y)(1[01]|[1-9])\b/))) return { cur: "cam", n: +m[1] };
    if ((m = t.match(/\b(?:primary\s?|p)([1-7])\b/))) return { cur: "pri", n: +m[1] };
    if ((m = t.match(/\b(?:(?:senior|form)\s?|s)([1-6])\b/))) return { cur: "sec", n: +m[1] };
    return null;
  }
  function classInfo(c) {
    if (c.cur === "cam") return {
      label: `Cambridge Year ${c.n}`, file: `cambridge/Year${c.n}.pdf`, anchor: `year${c.n}`,
      price: c.n <= 6 ? "3,000" : "5,000",
      stage: c.n <= 6 ? "Cambridge Primary Computing" : c.n <= 9 ? "Cambridge Lower Secondary Computing" : "Cambridge IGCSE"
    };
    if (c.cur === "pri") return { label: `Uganda Primary ${c.n} (P${c.n})`, file: `primary/P${c.n}-Computer.pdf`, anchor: `p${c.n}`, price: "3,000", stage: "Uganda Primary Computer" };
    return { label: `Uganda Senior ${c.n} (S${c.n})`, file: `holiday/S${c.n}-ICT.pdf`, anchor: `s${c.n}`, price: "5,000", stage: `Uganda ${c.n <= 4 ? "O-Level" : "A-Level"} ICT` };
  }
  const fileCache = {};
  async function fileExists(path) {
    if (location.protocol === "file:") return true;
    if (path in fileCache) return fileCache[path];
    try { const r = await fetch(path, { method: "HEAD", cache: "no-cache" }); fileCache[path] = r.ok; }
    catch (e) { fileCache[path] = true; }
    return fileCache[path];
  }
  const answersBtn = (label, price) => waBtn(`Get answers · UGX ${price}`, `Hello Mr. Paul, I'd like the answers for ${label} holiday work (UGX ${price}). My name is: `);
  const priceTable = `<ul>
      <li>🟡 <b>Secondary: UGX 5,000</b><br><small>Uganda S1–S6 · Cambridge Year 7–11</small></li>
      <li>🟢 <b>Primary: UGX 3,000</b><br><small>Uganda P1–P7 · Cambridge Year 1–6</small></li></ul>`;

  async function holidayAnswer(q) {
    const c = classRef(q || "");
    const t = norm(q || "");
    if (c) {
      const info = classInfo(c);
      const ready = await fileExists(info.file);
      const dl = ready
        ? `<a class="mpai-cta call" href="${info.file}" target="_blank" rel="noopener">📄 Download ${info.label.replace(/ \(.*\)/, "")} PDF</a>`
        : "";
      return `${ready ? "Here you go! 🎉" : "Great choice! 🙌"} <b>${info.label}</b> holiday work <small>(${info.stage})</small>.
        ${ready ? "It's a free PDF, with no login needed." : "This pack is being prepared and will be up soon. Tap below and Mr. Paul will send it to you or tell you when it's ready."}
        <div class="mpai-actions">${dl}${ready ? "" : waBtn("Notify me", `Hello Mr. Paul, please send me the ${info.label} holiday work when it's ready. My name is: `)}</div>
        ✅ <b>Answers</b> for this class are <b>UGX ${info.price}</b>. Attempt the questions first, then tap below and Mr. Paul will confirm payment details and send them.
        <div class="mpai-actions">${answersBtn(info.label, info.price)}</div>
        <a href="${ACADEMY}#${info.anchor}">See it on the Academy page →</a>`;
    }
    if (/\b(answer|answers|price|cost|how much|pay|marking)\b/.test(t)) {
      return `✅ <b>Holiday work answers</b> are sent by Mr. Paul on WhatsApp:${priceTable}
        Tell me your class (for example <i>Year 5</i>, <i>P4</i> or <i>S2</i>) and I'll give you the PDF and a ready-made answers request. 😊`;
    }
    if (/cambridge|igcse/.test(t)) {
      return `🎓 <b>Cambridge holiday work</b> is available for <b>Year 1 to Year 11</b>:
        <div class="mpai-pdfs">${Array.from({ length: 11 }, (_, k) => `<a href="${ACADEMY}#year${k + 1}">Y${k + 1}</a>`).join("")}</div>
        Answers: <b>UGX 3,000</b> for Year 1–6 and <b>UGX 5,000</b> for Year 7–11.<br>Which year are you in? Just type it, for example <i>Year 5</i>.`;
    }
    if (/primary/.test(t)) {
      return `🧒🏾 <b>Uganda Primary Computer</b> holiday work, <b>P1 to P7</b>:
        <div class="mpai-pdfs">${Array.from({ length: 7 }, (_, k) => `<a href="${ACADEMY}#p${k + 1}">P${k + 1}</a>`).join("")}</div>
        Answers: <b>UGX 3,000</b> per class. Which class are you in?`;
    }
    if (/secondary|senior|uganda|national/.test(t)) {
      return `📚 <b>Uganda Secondary ICT</b> holiday work, <b>S1 to S6</b>:
        <div class="mpai-pdfs">${[1, 2, 3, 4, 5, 6].map(n => `<a href="holiday/S${n}-ICT.pdf" target="_blank" rel="noopener">S${n}</a>`).join("")}</div>
        Answers: <b>UGX 5,000</b> per class. Tap your class to download, or tell me your class for an answers request.`;
    }
    return `📚 Free holiday work is available for <b>three curricula</b>:
      <ul><li>🎓 <b>Cambridge</b>: Year 1 to Year 11</li><li>🧒🏾 <b>Uganda Primary</b>: P1 to P7</li><li>🇺🇬 <b>Uganda Secondary</b>: S1 to S6</li></ul>
      Answers are on WhatsApp: <b>UGX 3,000</b> for primary and <b>UGX 5,000</b> for secondary.<br>
      Which class are you in? Type it, for example <i>Year 5</i>, <i>P4</i> or <i>S2</i>. 😊`;
  }

  // the main demos, used by the "demos" answer (all links exactly as on the site)
  const DEMO_LINKS = [
    { title: "School Report Card System: demo video", href: "https://youtu.be/sLqU85XLha0", kind: "video" },
    { title: "Holy Family Secondary School website", href: "https://holyfamilyss.github.io", kind: "site" },
    { title: "St. Austin's High School website", href: "https://staustinhighschool.github.io/", kind: "site" },
    { title: "Livestreams of school & church events", href: "https://www.youtube.com/@Paul_Ssekanaabi/streams", kind: "video" },
    { title: "Mr. Paul ICT Academy", href: inAcademy ? "academy.html" : "academy.html", kind: "page" }
  ];

  function fallback(text) {
    return {
      answer: () => `Good question! I don't have a ready answer for that one, but Mr. Paul can help you personally. Tap below to send it to him on WhatsApp. 💬`,
      cta: ["Ask Mr. Paul on WhatsApp", `Hello Mr. Paul, I have a question from your website: ${text}`],
      chips: ["Services", "Pricing", "Contact"]
    };
  }

  /* ---------------- Styles ---------------- */
  const css = `
  .mpai, .mpai * { box-sizing: border-box; }
  .mpai { --c1:#38d6ff; --c2:#2f6bff; --c3:#8b5cff; --gold:#f6c04a; --bg:#0a1434; --ink:#eaf0ff; --mut:#9fb0d6;
    position: fixed; right: 22px; bottom: 22px; z-index: 6000; font-family: "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1.5; }
  .mpai-fab { position: relative; width: 66px; height: 66px; border-radius: 50%; border: 0; padding: 0; cursor: pointer;
    background: radial-gradient(circle at 30% 25%, #4d86ff, #1a3fd1 60%, #0b1f7a); box-shadow: 0 18px 40px -10px rgba(47,107,255,.85);
    display: grid; place-items: center; transition: transform .45s cubic-bezier(.22,1,.36,1); }
  .mpai-fab:hover { transform: translateY(-3px) scale(1.06); }
  .mpai-fab::before { content:""; position:absolute; inset:-5px; border-radius:50%; padding:2px;
    background: conic-gradient(from var(--mpa,0deg), var(--c1), var(--c2), var(--gold), var(--c3), var(--c1));
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
    animation: mpaiSpin 4s linear infinite; }
  .mpai-fab::after { content:""; position:absolute; inset:0; border-radius:50%; box-shadow:0 0 0 0 rgba(56,214,255,.55); animation: mpaiPing 2.6s infinite; }
  @property --mpa { syntax:"<angle>"; initial-value:0deg; inherits:false; }
  @keyframes mpaiSpin { to { --mpa: 360deg; } }
  @keyframes mpaiPing { 70% { box-shadow:0 0 0 18px rgba(56,214,255,0); } 100% { box-shadow:0 0 0 0 rgba(56,214,255,0); } }
  .mpai-fab img { width: 60px; height: 60px; border-radius: 50%; object-fit: cover; object-position: 50% 30%; border: 2px solid rgba(255,255,255,.85); transition: transform .5s, opacity .3s; }
  .mpai-fab:hover img { transform: scale(1.04); }
  .mpai-fab .x { position:absolute; color:#fff; font-size:26px; font-weight:300; opacity:0; transform: rotate(-90deg); transition: transform .5s, opacity .3s; }
  .mpai.open .mpai-fab img { opacity:0; transform: rotate(90deg) scale(.5); }
  .mpai.open .mpai-fab .x { opacity:1; transform:none; }
  .mpai.open .mpai-fab::after { animation: none; }
  .mpai-online { position:absolute; right:3px; bottom:3px; width:15px; height:15px; border-radius:50%; background:#25d366; border:3px solid #0b1f7a; z-index:1; }
  .mpai-label { position:absolute; right: 80px; top: 50%; transform: translateY(-50%); white-space:nowrap; pointer-events:none;
    font-size:.8rem; font-weight:800; letter-spacing:.02em; color:#fff; padding:6px 12px; border-radius:999px;
    background: linear-gradient(120deg, var(--c1), var(--c2)); box-shadow:0 10px 24px -8px rgba(47,107,255,.8);
    opacity:0; transition: opacity .4s, transform .4s; }
  .mpai:not(.open):hover .mpai-label { opacity:1; transform: translateY(-50%) translateX(-4px); }

  .mpai-teaser { position:absolute; right: 4px; bottom: 82px; width: 250px; padding: 14px 34px 14px 16px; border-radius: 18px 18px 4px 18px;
    background: rgba(10,20,52,.92); color: var(--ink); border: 1px solid rgba(255,255,255,.14); font-size:.9rem; cursor:pointer;
    -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); box-shadow: 0 20px 50px -20px rgba(0,0,0,.9);
    opacity:0; transform: translateY(12px) scale(.96); transform-origin: bottom right; pointer-events:none; transition: opacity .5s, transform .6s cubic-bezier(.22,1,.36,1); }
  .mpai-teaser.show { opacity:1; transform:none; pointer-events:auto; }
  .mpai-teaser b { color:#fff; }
  .mpai-teaser button { position:absolute; top:6px; right:8px; background:none; border:0; color:var(--mut); font-size:18px; cursor:pointer; line-height:1; }

  .mpai-panel { position:absolute; right:0; bottom: 84px; width: 380px; height: min(620px, calc(100vh - 130px)); display:flex; flex-direction:column;
    border-radius: 24px; overflow:hidden; color: var(--ink);
    background: linear-gradient(180deg, rgba(13,26,70,.97), rgba(6,13,38,.98));
    border: 1px solid rgba(255,255,255,.14); box-shadow: 0 40px 90px -30px rgba(0,0,0,.95), 0 0 60px -20px rgba(47,107,255,.5);
    -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px);
    opacity:0; transform: translateY(20px) scale(.92); transform-origin: bottom right; pointer-events:none; visibility:hidden;
    transition: opacity .35s, transform .55s cubic-bezier(.22,1,.36,1), visibility .55s; }
  .mpai.open .mpai-panel { opacity:1; transform:none; pointer-events:auto; visibility:visible; }

  .mpai-head { position:relative; display:flex; align-items:center; gap:12px; padding: 16px 16px 16px 18px;
    background: radial-gradient(400px 120px at 0% 0%, rgba(56,214,255,.28), transparent 70%), linear-gradient(120deg, #1a3fd1, #0e2470);
    border-bottom: 1px solid rgba(255,255,255,.12); }
  .mpai-head .av { position:relative; width:44px; height:44px; border-radius:50%; flex:none; background:#0b1f7a; display:grid; place-items:center; box-shadow: 0 0 0 2px rgba(255,255,255,.25); }
  .mpai-head .av img { width:44px; height:44px; border-radius:50%; object-fit:cover; }
  .mpai-head .av i { position:absolute; right:0; bottom:0; width:11px; height:11px; border-radius:50%; background:#25d366; border:2px solid #1a3fd1; }
  .mpai-head h4 { margin:0; font-family: "Sora", inherit; font-size:1.02rem; letter-spacing:-.01em; color:#fff; }
  .mpai-head h4 span { font-size:.65rem; vertical-align: 2px; margin-left:6px; padding:2px 7px; border-radius:999px; background: linear-gradient(120deg, #ffe08a, #f6c04a); color:#2a1d00; font-weight:800; letter-spacing:.06em; }
  .mpai-head p { margin:0; font-size:.78rem; color:#c9d8ff; }
  .mpai-head .tools { margin-left:auto; display:flex; gap:6px; }
  .mpai-head .tools button { width:34px; height:34px; border-radius:10px; border:1px solid rgba(255,255,255,.18); background: rgba(255,255,255,.08); color:#fff; cursor:pointer; font-size:15px; display:grid; place-items:center; transition: background .3s; }
  .mpai-head .tools button:hover { background: rgba(255,255,255,.2); }

  .mpai-body { flex:1; overflow-y:auto; padding: 18px 16px 8px; scroll-behavior:smooth; overscroll-behavior: contain; }
  .mpai-body::-webkit-scrollbar { width: 6px; } .mpai-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,.15); border-radius: 6px; }
  .mpai-msg { display:flex; gap:8px; margin-bottom: 12px; animation: mpaiIn .5s cubic-bezier(.22,1,.36,1) both; }
  @keyframes mpaiIn { from { opacity:0; transform: translateY(10px) scale(.98); } }
  .mpai-msg .b { max-width: 84%; padding: 11px 14px; font-size: .92rem; border-radius: 18px; word-wrap: break-word; }
  .mpai-msg.bot .b { background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.1); border-top-left-radius: 6px; }
  .mpai-msg.bot .mini { width:28px; height:28px; flex:none; border-radius:50%; background:#0b1f7a; display:grid; place-items:center; align-self:flex-end; }
  .mpai-msg.bot .mini img { width:28px; height:28px; border-radius:50%; object-fit:cover; }
  .mpai-msg.me { justify-content:flex-end; }
  .mpai-msg.me .b { background: linear-gradient(120deg, #2f6bff, #1a3fd1); color:#fff; border-top-right-radius: 6px; box-shadow: 0 10px 24px -12px rgba(47,107,255,.9); }
  .mpai-msg .b ul { margin: 8px 0; padding-left: 4px; list-style: none; }
  .mpai-msg .b li { margin: 4px 0; }
  .mpai-msg .b a { color: var(--c1); font-weight: 700; text-decoration: none; }
  .mpai-msg .b a:hover { text-decoration: underline; }
  .mpai-pdfs { display:flex; flex-wrap:wrap; gap:6px; margin: 10px 0; }
  .mpai-pdfs a { padding: 6px 12px; border-radius: 10px; background: rgba(246,192,74,.14); border:1px solid rgba(246,192,74,.35); color: var(--gold) !important; }
  .mpai-cta { display:inline-flex; align-items:center; gap:8px; margin-top: 10px; padding: 9px 14px; border-radius: 999px; font-weight:800; font-size:.85rem;
    background:#25d366; color:#04210f !important; text-decoration:none !important; box-shadow: 0 10px 24px -10px rgba(37,211,102,.9); transition: transform .3s; }
  .mpai-cta:hover { transform: translateY(-2px); }
  .mpai-cta svg { width:16px; height:16px; }

  .mpai-actions { display:flex; flex-wrap:wrap; gap:8px; margin: 10px 0 4px; }
  .mpai-actions .mpai-cta { margin-top:0; }
  .mpai-cta.call { background: linear-gradient(120deg, #38d6ff, #2f6bff); color:#fff !important; box-shadow: 0 10px 24px -10px rgba(47,107,255,.9); }
  .mpai-cta.ghost { background: rgba(255,255,255,.08); color:#fff !important; border:1px solid rgba(255,255,255,.2); box-shadow:none; }
  .mpai-quote { margin: 10px 0; padding: 10px 12px; border-left: 3px solid var(--gold); border-radius: 10px; background: rgba(246,192,74,.08); white-space: pre-wrap; font-size:.88rem; }
  .mpai-found-h { margin: 12px 0 6px; font-size:.8rem; font-weight:800; color: var(--mut); }
  .mpai-found { display:flex; flex-direction:column; gap:6px; margin: 8px 0 6px; }
  .mpai-found a { display:flex; align-items:center; gap:10px; padding: 9px 12px; border-radius: 12px; text-decoration:none !important;
    background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.12); color: var(--ink) !important; font-weight:600 !important; transition: background .3s, border-color .3s, transform .3s; }
  .mpai-found a:hover { background: rgba(56,214,255,.12); border-color: rgba(56,214,255,.5); transform: translateX(3px); }
  .mpai-found .i { font-size: 1.1rem; }
  .mpai-found .t { display:flex; flex-direction:column; line-height:1.3; min-width:0; flex:1; }
  .mpai-found b { font-size:.86rem; }
  .mpai-found small { font-size:.72rem; color: var(--c1); font-weight:700; }
  .mpai-found .go { color: var(--c1); }
  .mpai-typing { display:inline-flex; gap:4px; padding: 14px 16px !important; }
  .mpai-typing i { width:7px; height:7px; border-radius:50%; background: var(--c1); animation: mpaiDot 1.2s infinite ease-in-out; }
  .mpai-typing i:nth-child(2) { animation-delay: .15s; background: var(--c2); }
  .mpai-typing i:nth-child(3) { animation-delay: .3s; background: var(--gold); }
  @keyframes mpaiDot { 0%, 80%, 100% { transform: translateY(0); opacity:.5; } 40% { transform: translateY(-6px); opacity:1; } }

  .mpai-chips { display:flex; gap:8px; padding: 4px 16px 10px; overflow-x:auto; scrollbar-width:none; }
  .mpai-chips::-webkit-scrollbar { display:none; }
  .mpai-chips button { flex:none; padding: 7px 13px; border-radius: 999px; cursor:pointer; font: inherit; font-size:.8rem; font-weight:700;
    color:#dbe6ff; background: rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.16); transition: background .3s, border-color .3s, transform .3s; animation: mpaiIn .5s both; }
  .mpai-chips button:hover { background: rgba(56,214,255,.16); border-color: rgba(56,214,255,.6); transform: translateY(-2px); }

  .mpai-form { display:flex; gap:8px; padding: 12px 14px 10px; border-top: 1px solid rgba(255,255,255,.1); background: rgba(0,0,0,.18); }
  .mpai-form input { flex:1; min-width:0; padding: 12px 16px; border-radius: 999px; border:1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.06);
    color:#fff; font: inherit; font-size: 16px; outline: none; transition: border-color .3s, box-shadow .3s; }
  .mpai-form input::placeholder { color: #8394bd; }
  .mpai-form input:focus { border-color: rgba(56,214,255,.7); box-shadow: 0 0 0 4px rgba(56,214,255,.15); }
  .mpai-form button { width:46px; height:46px; flex:none; border-radius:50%; border:0; cursor:pointer; display:grid; place-items:center;
    background: linear-gradient(120deg, #38d6ff, #2f6bff); box-shadow: 0 10px 24px -10px rgba(47,107,255,.9); transition: transform .3s; }
  .mpai-form button:hover { transform: scale(1.08) rotate(-8deg); }
  .mpai-form svg { width:20px; height:20px; fill:none; stroke:#fff; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round; }
  .mpai-foot { text-align:center; font-size:.68rem; color:#7385b0; padding: 0 0 10px; background: rgba(0,0,0,.18); }

  @media (max-width: 520px) {
    .mpai { right: 14px; bottom: 14px; }
    .mpai-fab { width: 58px; height: 58px; }
    .mpai-fab img { width: 52px; height: 52px; }
    .mpai-panel { position: fixed; inset: auto 0 0 0; width: 100%; height: 88vh; height: 88dvh; border-radius: 24px 24px 0 0; bottom: 0; }
    .mpai.open .mpai-fab { opacity: 0; pointer-events: none; }
    .mpai-teaser { width: 220px; bottom: 72px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .mpai *, .mpai *::before, .mpai *::after { animation: none !important; transition-duration: .01ms !important; }
  }`;

  /* ---------------- Build widget ---------------- */
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const WA_ICON = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.2.5.1.6 0l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.3z"/></svg>`;

  const root = document.createElement("div");
  root.className = "mpai";
  root.innerHTML = `
    <div class="mpai-teaser" role="button" tabindex="0"><span class="tt">👋 Hi! I'm <b>Mr. Paul AI</b>. Need a website, report card system or ICT training? Ask me anything!</span><button type="button" aria-label="Dismiss">×</button></div>
    <div class="mpai-panel" role="dialog" aria-modal="false" aria-label="Chat with ${CONFIG.name}">
      <header class="mpai-head">
        <div class="av"><img src="${CONFIG.avatar}" alt=""><i></i></div>
        <div><h4>${CONFIG.name}<span>AI</span></h4><p>Online · replies instantly</p></div>
        <div class="tools">
          <button type="button" class="reset" title="New chat" aria-label="Start a new chat">↺</button>
          <button type="button" class="close" title="Close" aria-label="Close chat">✕</button>
        </div>
      </header>
      <div class="mpai-body" aria-live="polite"></div>
      <div class="mpai-chips"></div>
      <form class="mpai-form" autocomplete="off">
        <input type="text" name="q" placeholder="Ask about websites, training, prices…" aria-label="Type your message" maxlength="500">
        <button type="submit" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
      <div class="mpai-foot">Mr. Paul AI can make mistakes · For quotes, confirm with Mr. Paul on WhatsApp</div>
    </div>
    <span class="mpai-label">Ask Mr. Paul AI</span>
    <button type="button" class="mpai-fab" aria-label="Open Mr. Paul AI chat" aria-expanded="false">
      <img src="${CONFIG.avatar}" alt=""><span class="x">✕</span><span class="mpai-online"></span>
    </button>`;
  document.body.appendChild(root);

  const fab = root.querySelector(".mpai-fab");
  const body = root.querySelector(".mpai-body");
  const chipsEl = root.querySelector(".mpai-chips");
  const form = root.querySelector(".mpai-form");
  const input = form.querySelector("input");
  const teaser = root.querySelector(".mpai-teaser");
  const history = []; // {role, content} for the optional live endpoint
  let started = false, busy = false;

  /* ---------- session memory (per tab, safe if storage is blocked) ---------- */
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  /* ================================================================
     Conversation state, follow-up timer and site search
  ================================================================ */
  const state = { awaitingBrief: false, queued: [] };
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  };
  const CALL_MS = CONFIG.callAfterMin * 60000;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clock = t => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  // when did this visitor last tap a WhatsApp button? (kept across page loads)
  const follow = {
    at() { const v = Number(LS.get("mpai-wa-at")); return v && Date.now() - v < 6 * 3600e3 ? v : 0; },
    mins() { const a = this.at(); return a ? (Date.now() - a) / 60000 : null; },
    mark() { LS.set("mpai-wa-at", Date.now()); scheduleNudge(); }
  };

  const PHONE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>`;
  const callBtn = () => `<a class="mpai-cta call" href="tel:${CONFIG.phone}">${PHONE_ICON}Call Mr. Paul</a>`;
  const smsBtn = text => `<a class="mpai-cta ghost" href="sms:${CONFIG.phone}?body=${encodeURIComponent(text)}">💬 Send SMS</a>`;
  const waBtn = (label, text) => `<a class="mpai-cta" href="${wa(text)}" target="_blank" rel="noopener">${WA_ICON}${label}</a>`;

  function unavailableAnswer() {
    const m = follow.mins();
    const due = follow.at() + CALL_MS;
    const helpWhileWaiting = `<br>While you wait, I'm here for you. I can show you <b>live demos</b> of his work, explain his <b>services</b>, or <b>take your details</b> so he has everything ready the moment he's back. 💙`;
    if (m !== null && m < CONFIG.callAfterMin) {
      const left = Math.max(1, Math.ceil(CONFIG.callAfterMin - m));
      return `I completely understand, and thank you for your patience. 🙏 Waiting is never fun!<br><br>
        You messaged Mr. Paul about <b>${Math.max(1, Math.round(m))} minute${Math.round(m) > 1 ? "s" : ""} ago</b>. He reads and answers every message himself. When he's teaching a lesson or on site with a client, a reply can take a little while, but your message is waiting for him.<br><br>
        ⏰ <b>Here's the plan:</b> give him until <b>${clock(due)}</b> (about ${left} more minute${left > 1 ? "s" : ""}). If there's still no reply by then, call him directly. I'll remind you right here.
        <div class="mpai-actions">${callBtn()}</div>${helpWhileWaiting}`;
    }
    return `I'm sorry you've been waiting. 🙏 Your time matters, and Mr. Paul would much rather speak with you than miss you.<br><br>
      📞 <b>The quickest way to reach him now is a direct call</b> on <b>${CONFIG.phone}</b>:
      <div class="mpai-actions">${callBtn()}${smsBtn("Hello Mr. Paul, I messaged you from your website about a project. Please call me back when you're free. My name is ")}</div>
      If he doesn't pick up, he's most likely in a lesson. Leave an SMS or a WhatsApp voice note with your name, and he'll get back to you as soon as he's free.
      You've come to the right person, and it's worth the short wait. 💪${helpWhileWaiting}`;
  }

  function briefAnswer(text) {
    const msg = `Hello Mr. Paul, I was chatting with Mr. Paul AI on your website. Here are my details:\n\n${text}\n\nPlease get back to me when you're free. Thank you!`;
    return `Perfect, thank you! 🙌 Here's your message, ready to send:
      <blockquote class="mpai-quote">${esc(text)}</blockquote>
      Pick whichever is easiest for you:
      <div class="mpai-actions">${waBtn("Send on WhatsApp", msg)}${smsBtn(msg)}<a class="mpai-cta ghost" href="mailto:${CONFIG.email}?subject=${encodeURIComponent("Enquiry from your website")}&body=${encodeURIComponent(msg)}">✉️ Email</a></div>
      With your details in one message, Mr. Paul can reply with real answers straight away instead of asking questions first. You're in good hands! 💙`;
  }

  /* ---------- follow-up: nudge to call after N minutes ---------- */
  let nudgeTimer = null, pendingNudge = false;
  function nudgeHtml() {
    return `⏰ It's been about <b>${CONFIG.callAfterMin} minutes</b> since you messaged Mr. Paul on WhatsApp. Has he replied yet?<br><br>
      If not, please don't give up. He's most likely in a lesson. A <b>direct call</b> is the fastest way to reach him now:
      <div class="mpai-actions">${callBtn()}${smsBtn("Hello Mr. Paul, I messaged you on WhatsApp from your website. Please call me back when you're free. My name is ")}</div>`;
  }
  function scheduleNudge() {
    clearTimeout(nudgeTimer);
    const at = follow.at();
    if (!at || LS.get("mpai-nudged") === String(at)) return;
    nudgeTimer = setTimeout(fireNudge, Math.max(0, at + CALL_MS - Date.now()));
  }
  function fireNudge() {
    if (document.hidden) { pendingNudge = true; return; } // show it when they come back
    pendingNudge = false;
    LS.set("mpai-nudged", follow.at());
    deliver(nudgeHtml(), ["Call Mr. Paul", "Leave my details", "See demos"],
      "⏰ No reply from Mr. Paul yet? Tap here and I'll help you reach him directly.");
  }
  // post a bot message now if the chat is open, otherwise queue it and show the teaser
  function deliver(html, chips, teaserText) {
    if (root.classList.contains("open") && started) { addMsg("bot", html); setChips(chips); }
    else { state.queued.push([html, chips]); showTeaser(teaserText); }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    if (pendingNudge) { fireNudge(); return; }
    const at = follow.at(), m = follow.mins();
    if (at && m >= 1 && m < CONFIG.callAfterMin && LS.get("mpai-wb") !== String(at)) {
      LS.set("mpai-wb", at);
      deliver(`Welcome back! 👋 Has Mr. Paul replied? If he's in a lesson, it can take a few minutes. Your message is safe with him.<br><br>If you haven't heard back by <b>${clock(at + CALL_MS)}</b>, I'll show you how to call him directly. ⏰`,
        ["See demos", "Leave my details", "Services"],
        "👋 Welcome back! Waiting for Mr. Paul's reply? Tap here, I can help meanwhile.");
    }
  });
  // any WhatsApp button on the page starts the follow-up clock
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest('a[href*="wa.me/"]')) follow.mark();
  }, true);

  /* ---------- site search: reads every page of the site ---------- */
  const SITE = { docs: [], ready: null };
  const clean = s => (s || "").replace(/\s+/g, " ").trim();
  function kindOf(href) {
    if (/youtu\.?be/i.test(href)) return "video";
    if (/\.pdf($|\?)/i.test(href)) return "pdf";
    try { return new URL(href).host === location.host ? "page" : "site"; } catch (e) { return "site"; }
  }
  function buildDocs(doc, pageUrl) {
    const out = [];
    const base = new URL(pageUrl, location.href);
    const secOf = el => el.closest("section[id]");
    const secTitle = el => { const s = secOf(el); return s ? clean((s.querySelector("h1,h2") || {}).textContent) : ""; };
    // every useful link, described by the card or list item around it
    doc.querySelectorAll("a[href]").forEach(a => {
      if (a.closest(".mpai, nav, header, footer")) return;
      const raw = a.getAttribute("href");
      if (!raw || raw === "#" || /^(mailto:|tel:|sms:|javascript:)/i.test(raw) || /wa\.me/i.test(raw)) return;
      const href = new URL(raw, base).href;
      const box = a.closest(".project-link, .service-card, li, article, [class*='card']") || a;
      const title = clean((box.querySelector("h3, h4, h2") || {}).textContent) || clean(a.textContent);
      if (!title) return;
      out.push({ title, text: `${secTitle(a)} ${clean(box.textContent).slice(0, 500)}`, href, kind: kindOf(href) });
    });
    // cards without a link (point to their section)
    doc.querySelectorAll("section h3").forEach(h => {
      if (h.closest("a, .mpai")) return;
      const s = secOf(h);
      const href = s ? new URL("#" + s.id, base).href : base.href.split("#")[0];
      out.push({ title: clean(h.textContent), text: `${secTitle(h)} ${clean(h.parentElement.textContent).slice(0, 500)}`, href, kind: "section" });
    });
    // whole sections
    doc.querySelectorAll("section[id]").forEach(s => {
      if (s.closest(".mpai")) return;
      out.push({ title: clean((s.querySelector("h1,h2,h3") || {}).textContent) || s.id, text: clean(s.textContent).slice(0, 1500), href: new URL("#" + s.id, base).href, kind: "section", weak: true });
    });
    return out;
  }
  SITE.ready = (async () => {
    const here = inAcademy ? "academy.html" : "index.html";
    SITE.docs = buildDocs(document, here);
    const other = inAcademy ? "index.html" : "academy.html";
    try {
      const res = await fetch(other, { cache: "force-cache" });
      if (res.ok) {
        const doc = new DOMParser().parseFromString(await res.text(), "text/html");
        SITE.docs = SITE.docs.concat(buildDocs(doc, other));
      }
    } catch (e) { /* offline or opened from a file: current page is still searchable */ }
  })();

  const STOP = new Set("a an the is are was were be i im me my you your u he his him mr paul paul s to of for in on at and or with can could do does how what where which who whom please show give find see link links about want need get have has it this that there any some tell know would like is it".split(" "));
  const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w;
  const terms = s => norm(s).split(" ").filter(w => w.length > 1 && !STOP.has(w)).map(stem);
  function search(q, n = 3) {
    const qt = [...new Set(terms(q))];
    if (!qt.length) return [];
    const raw = norm(q).split(" ").filter(w => !STOP.has(w));
    const best = new Map();
    for (const d of SITE.docs) {
      const tt = terms(d.title), tx = new Set(terms(d.text));
      let s = 0, titleHits = 0;
      for (const w of qt) { if (tt.includes(w)) { s += 3; titleHits++; } else if (tx.has(w)) s += 1; }
      const nt = norm(d.title);
      for (let i = 0; i < raw.length - 1; i++) if (nt.includes(`${raw[i]} ${raw[i + 1]}`)) s += 3; // phrase like "holy family"
      if (d.weak) s -= 1;
      if (s < 3 || (!titleHits && s < 4)) continue;
      const prev = best.get(d.href);
      if (!prev || prev.s < s) best.set(d.href, { d, s });
    }
    const ranked = [...best.values()].sort((a, b) => b.s - a.s);
    const top = ranked.length ? ranked[0].s : 0;
    return ranked.filter(r => r.s >= top * 0.7).slice(0, n); // keep only strong matches
  }
  const KIND = {
    video: ["▶️", "Watch video"], pdf: ["📄", "Open PDF"], site: ["🌐", "Visit live site"],
    page: ["📍", "Open page"], section: ["📍", "On this site"]
  };
  function linksHtml(results, heading) {
    if (!results.length) return "";
    return `${heading ? `<p class="mpai-found-h">${heading}</p>` : ""}<div class="mpai-found">${results.map(({ d }) => {
      const [icon, label] = KIND[d.kind] || KIND.site;
      const external = d.kind === "video" || d.kind === "site" || d.kind === "pdf";
      return `<a href="${esc(d.href)}"${external ? ' target="_blank" rel="noopener"' : ""}><span class="i">${icon}</span><span class="t"><b>${esc(d.title)}</b><small>${label}</small></span><span class="go">→</span></a>`;
    }).join("")}</div>`;
  }

  /* ---------- rendering ---------- */
  function addMsg(who, html) {
    const row = document.createElement("div");
    row.className = `mpai-msg ${who}`;
    row.innerHTML = who === "bot"
      ? `<div class="mini"><img src="${CONFIG.avatar}" alt=""></div><div class="b">${html}</div>`
      : `<div class="b"></div>`;
    if (who === "me") row.querySelector(".b").textContent = html;
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
    return row;
  }
  function setChips(list) {
    chipsEl.innerHTML = "";
    (list || []).forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = c; b.style.animationDelay = `${i * 0.05}s`;
      b.addEventListener("click", () => send(c, CHIP_MAP[c] || c));
      chipsEl.appendChild(b);
    });
  }
  const typing = () => addMsg("bot", `<span class="mpai-typing"><i></i><i></i><i></i></span>`);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function ctaHtml(cta) {
    return cta ? `<br><a class="mpai-cta" href="${wa(cta[1])}" target="_blank" rel="noopener">${WA_ICON}${cta[0]}</a>` : "";
  }

  /* ---------- optional live AI ---------- */
  async function askLive(text) {
    if (!CONFIG.endpoint) return null;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch(CONFIG.endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ messages: history.slice(-12) })
      });
      clearTimeout(t);
      if (!res.ok) return null;
      const data = await res.json();
      return typeof data.reply === "string" && data.reply.trim() ? data.reply.trim() : null;
    } catch (e) { return null; }
  }
  const escapeHtml = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // light formatting for live replies: **bold**, links, line breaks
  const fmt = s => escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
    .replace(/\n/g, "<br>");

  /* ---------- conversation ---------- */
  async function send(shown, query) {
    if (busy) return;
    const text = (shown || "").trim();
    if (!text) return;
    busy = true;
    addMsg("me", text);
    setChips([]);
    history.push({ role: "user", content: text });
    const t = typing();
    const started = performance.now();

    // wait (briefly) for the site index so links are always exact
    await Promise.race([SITE.ready, sleep(1500)]);
    const intent = match(query || text);
    const found = search(query || text);
    const plain = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    let html, chips;

    // after "Leave my details", whatever the visitor types next is their details (chips still work normally)
    if (state.awaitingBrief && query === undefined) {
      state.awaitingBrief = false;
      html = briefAnswer(text);
      chips = ["See demos", "Services"];
    } else {
      if (intent && intent.id !== "brief") state.awaitingBrief = false;
      const live = await askLive(text);
      if (live) {
        html = fmt(live);
        const extra = found.filter(r => !live.includes(r.d.href)).slice(0, 2);
        html += linksHtml(extra, "📍 Helpful links on this site:");
        chips = intent ? intent.chips : ["Get a quote", "Contact"];
      } else if (intent) {
        html = (await intent.answer(query || text)) + ctaHtml(intent.cta);
        // add exact matching pages, demos or PDFs from the site that the answer didn't already link
        if (!["greet", "thanks", "ai", "unavailable", "call", "brief", "demos", "holiday"].includes(intent.id)) {
          const bare = h => h.replace(location.origin + "/", "").replace(/\/$/, "");
          const extra = found.filter(r => r.s >= 5 && !html.includes(bare(r.d.href))).slice(0, 2);
          html += linksHtml(extra, "📍 Also on this site:");
        }
        chips = intent.chips;
      } else if (found.length) {
        html = `Here's what I found on Mr. Paul's site for you 👇${linksHtml(found, "")}Want more detail? Mr. Paul can explain it personally.` +
          ctaHtml(["Ask Mr. Paul on WhatsApp", `Hello Mr. Paul, I have a question from your website: ${text}`]);
        chips = ["See demos", "Get a quote", "Contact"];
      } else {
        const it = fallback(text);
        html = it.answer() + ctaHtml(it.cta);
        chips = it.chips;
      }
    }
    history.push({ role: "assistant", content: plain(html) });
    // feel natural: show typing for at least ~0.7s
    const wait = Math.max(0, 700 + Math.min(html.length, 600) - (performance.now() - started));
    await sleep(wait);
    t.remove();
    addMsg("bot", html);
    setChips(chips);
    busy = false;
  }

  function flushQueued() {
    while (state.queued.length) { const [h, c] = state.queued.shift(); addMsg("bot", h); setChips(c); }
  }
  function showTeaser(text) {
    teaser.querySelector(".tt").textContent = text;
    teaser.classList.add("show");
    clearTimeout(showTeaser.t);
    showTeaser.t = setTimeout(() => teaser.classList.remove("show"), 20000);
  }

  function greet() {
    if (started) return;
    started = true;
    const t = typing();
    setTimeout(() => {
      t.remove();
      const hour = new Date().getHours();
      const part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      addMsg("bot", `${part}! 👋 I'm <b>Mr. Paul AI</b>, Mr. Paul's digital assistant.<br><br>Ask me about <b>websites</b>, <b>report card systems</b>, <b>ICT training</b>, <b>networks</b>, <b>livestreaming</b> or <b>holiday work</b> (Cambridge Year 1–11, Uganda P1–P7 and S1–S6), and I'll answer right away.`);
      setChips(["Services", "Get a quote", "See demos", "Holiday work", "About Mr. Paul"]);
      flushQueued();
    }, 650);
  }

  function open(state) {
    const isOpen = typeof state === "boolean" ? state : !root.classList.contains("open");
    root.classList.toggle("open", isOpen);
    fab.setAttribute("aria-expanded", String(isOpen));
    fab.setAttribute("aria-label", isOpen ? "Close Mr. Paul AI chat" : "Open Mr. Paul AI chat");
    teaser.classList.remove("show");
    store.set("mpai-seen", "1");
    if (isOpen) {
      if (started) flushQueued();
      greet();
      if (window.matchMedia("(hover: hover)").matches) setTimeout(() => input.focus(), 350);
    }
  }

  fab.addEventListener("click", () => open());
  root.querySelector(".close").addEventListener("click", () => open(false));
  root.querySelector(".reset").addEventListener("click", () => {
    body.innerHTML = ""; history.length = 0; started = false; state.awaitingBrief = false; greet();
  });
  teaser.addEventListener("click", e => {
    if (e.target.closest("button")) { teaser.classList.remove("show"); store.set("mpai-seen", "1"); return; }
    open(true);
  });
  teaser.addEventListener("keydown", e => { if (e.key === "Enter") open(true); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("open")) open(false); });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    send(v);
  });

  // friendly teaser once per visit
  if (!store.get("mpai-seen")) {
    setTimeout(() => { if (!root.classList.contains("open")) teaser.classList.add("show"); }, CONFIG.greetDelayMs);
    setTimeout(() => teaser.classList.remove("show"), CONFIG.greetDelayMs + 12000);
  }

  body.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank") return;
    const url = new URL(a.getAttribute("href"), location.href);
    if (url.pathname === location.pathname && url.hash && window.matchMedia("(max-width: 520px)").matches) open(false);
  });

  scheduleNudge();

  // let other buttons open the chat: <a href="#" data-open-ai>
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-open-ai]");
    if (t) { e.preventDefault(); open(true); }
  });
})();
