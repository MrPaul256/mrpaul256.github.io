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
          <li>✉️ Email: <a href="mailto:${CONFIG.email}">${CONFIG.email}</a></li>
          <li>▶ YouTube: <a href="https://youtube.com/@Paul_Ssekanaabi" target="_blank" rel="noopener">@Paul_Ssekanaabi</a></li>
          <li>𝕏 X: <a href="https://x.com/Paul_Ssekanaabi" target="_blank" rel="noopener">@Paul_Ssekanaabi</a></li>
        </ul>He's based in Uganda 🇺🇬.`,
      cta: ["Chat on WhatsApp now", "Hello Mr. Paul, I found you through your website."],
      chips: ["Services", "Get a quote"]
    },
    {
      id: "about",
      keys: ["who is", "about", "mr paul", "paul", "ssekanaabi", "yourself", "background", "experience", "qualification", "teacher", "director of studies", "ebenezer"],
      answer: () => `<b>Paul Ssekanaabi</b>, widely known as <b>Mr. Paul 🇺🇬</b>, is an ICT educator, web developer and digital creator from Uganda.
        <ul>
          <li>👨🏾‍🏫 Teaches Computer Studies at Ebenezer Classic Cambridge International School</li>
          <li>📚 Experienced in both <b>national and Cambridge</b> curricula</li>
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
      keys: ["holiday", "holiday work", "assignment", "homework", "pdf", "download", "s1", "s2", "s3", "s4", "s5", "s6", "senior", "student", "revision"],
      answer: () => `📚 <b>Students Holiday Work</b> packs for <b>S1 to S6</b> are free PDFs. Open them on any phone, tablet or computer, no login needed.
        <div class="mpai-pdfs">${[1,2,3,4,5,6].map(n => `<a href="holiday/S${n}-ICT.pdf" target="_blank" rel="noopener">S${n}</a>`).join("")}</div>
        Stuck on a question? Message Mr. Paul on WhatsApp and he'll help.`,
      cta: ["Ask about holiday work", "Hello Mr. Paul, I need help with my ICT holiday work. I'm in S"],
      chips: ["ICT Academy", "Training"]
    },
    {
      id: "academy",
      keys: ["academy", "ict academy", "learn", "study guide", "word", "excel", "powerpoint", "access", "wordpress", "html", "php", "mysql", "vba", "enroll", "enrol", "join"],
      answer: () => `<b>Mr. Paul ICT Academy</b>: <i>Learn · Practice · Succeed</i>.<br>Topics include MS Word, Excel (with VBA &amp; Mail Merge), PowerPoint, Access, HTML &amp; CSS, WordPress, PHP &amp; MySQL, AI assistants and graphic design.<br><br><a href="${inAcademy ? "#" : "academy.html"}">Open the Academy →</a>`,
      cta: ["Ask about joining", "Hello Mr. Paul, I'd like to join Mr. Paul ICT Academy."],
      chips: ["Holiday work", "Training", "Pricing"]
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
    "About Mr. Paul": "about mr paul", "ICT Academy": "academy", "Holiday work": "holiday work"
  };

  const norm = s => s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

  function match(text) {
    const t = ` ${norm(text)} `;
    let best = null, bestScore = 0;
    for (const intent of KB) {
      let score = 0;
      for (const k of intent.keys) {
        if (t.includes(` ${k} `)) score += 2 + k.split(" ").length;      // whole word / phrase
        else if (k.length > 4 && t.includes(k)) score += 1;                // partial (e.g. "websites")
      }
      // greetings/thanks only win when nothing more specific matched
      if ((intent.id === "greet" || intent.id === "thanks") && score) score = 1;
      if (score > bestScore) { bestScore = score; best = intent; }
    }
    return best;
  }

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
    <div class="mpai-teaser" role="button" tabindex="0">👋 Hi! I'm <b>Mr. Paul AI</b>. Need a website, report card system or ICT training? Ask me anything!<button type="button" aria-label="Dismiss">×</button></div>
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

    const intent = match(query || text);
    let html, chips;
    const live = await askLive(text);
    if (live) {
      html = fmt(live);
      chips = intent ? intent.chips : ["Get a quote", "Contact"];
      history.push({ role: "assistant", content: live });
    } else {
      const it = intent || fallback(text);
      html = it.answer() + ctaHtml(it.cta);
      chips = it.chips;
      history.push({ role: "assistant", content: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() });
    }
    // feel natural: show typing for at least ~0.7s
    const wait = Math.max(0, 700 + Math.min(html.length, 600) - (performance.now() - started));
    await sleep(wait);
    t.remove();
    addMsg("bot", html);
    setChips(chips);
    busy = false;
  }

  function greet() {
    if (started) return;
    started = true;
    const t = typing();
    setTimeout(() => {
      t.remove();
      const hour = new Date().getHours();
      const part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      addMsg("bot", `${part}! 👋 I'm <b>Mr. Paul AI</b>, Mr. Paul's digital assistant.<br><br>Ask me about <b>websites</b>, <b>report card systems</b>, <b>ICT training</b>, <b>networks</b>, <b>livestreaming</b> or <b>holiday work</b>, and I'll answer right away.`);
      setChips(["Services", "Get a quote", "Holiday work", "About Mr. Paul", "Contact"]);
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
      greet();
      if (window.matchMedia("(hover: hover)").matches) setTimeout(() => input.focus(), 350);
    }
  }

  fab.addEventListener("click", () => open());
  root.querySelector(".close").addEventListener("click", () => open(false));
  root.querySelector(".reset").addEventListener("click", () => {
    body.innerHTML = ""; history.length = 0; started = false; greet();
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

  // let other buttons open the chat: <a href="#" data-open-ai>
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-open-ai]");
    if (t) { e.preventDefault(); open(true); }
  });
})();
