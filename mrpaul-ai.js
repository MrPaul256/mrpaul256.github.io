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
      answer: () => `Hello! 👋 I'm <b>Mr. Paul AI</b>, Mr. Paul's digital assistant. I can help you plan a <b>website</b>, speed up your school's <b>report cards</b>, set up <b>training</b> or <b>Wi-Fi</b>, find <b>holiday work</b>, or just answer your questions.<br><br>What brings you here today? 😊`,
      chips: ["What do you offer?", "For my school", "For my business", "Holiday work"]
    },
    {
      id: "services",
      keys: ["service", "services", "offer", "offers", "what do you do", "what does he do", "what can you do", "what can he do", "what do you offer", "what does he offer", "bring on table", "bring on the table", "bring to the table", "to the table", "on table", "help with", "can you do", "work with", "hire", "skills", "skill", "expertise", "specialize", "specialise", "speciality", "specialty", "capabilities", "what else", "all services", "everything", "what you got", "areas", "what he does", "what you do"],
      answer: () => { state.topic = null; return `Great question! Here's what Mr. Paul brings to the table 💼
        <p class="mpai-h">🏫 For schools</p>
        <ul><li>📊 A <b>report card system</b> already in use (marks, grades, positions, printing)</li><li>🌐 Modern <b>school websites</b></li><li>🎓 <b>Staff &amp; student ICT training</b></li><li>📶 <b>Network &amp; Wi-Fi</b> setup and IT support</li><li>🎥 <b>Livestreaming</b> of events</li></ul>
        <p class="mpai-h">🏢 For businesses, churches &amp; organisations</p>
        <ul><li>🌐 Websites · 🎨 Logos, posters &amp; branding · 📶 Networks &amp; IT support · 🎥 Event streams</li></ul>
        <p class="mpai-h">🎓 For learners &amp; parents</p>
        <ul><li>Mr. Paul ICT Academy courses, holiday boot camps and free holiday work (Cambridge Year 1–11, Uganda P1–P7 &amp; S1–S6)</li></ul>
        <p class="mpai-h">⭐ What makes him different</p>
        <ul><li>He's a <b>classroom teacher and a developer</b>, so he understands how schools really work</li><li>Experienced in <b>Cambridge</b> (Computing &amp; IGCSE) and the <b>National curriculum</b>, and has served as Director of Studies</li><li>His systems are <b>in real use</b>, and his designs are made in-house</li><li>One person from <b>idea to launch to support</b></li></ul>
        So I can point you to what fits best: <b>who are you looking for help for?</b>`; },
      chips: ["For my school", "For my business", "For a learner", "Just exploring"]
    },
    {
      id: "website", flow: "website",
      keys: ["website", "websites", "web site", "web design", "webpage", "web page", "site", "web developer", "hosting", "domain", "online presence"],
      answer: () => `Mr. Paul builds <b>modern, fast, mobile-friendly websites</b> for schools, businesses, churches and individuals: news, admissions, galleries, forms, contact pages, and hosting set up for you. 🌐<br><br>Two of his live school sites:
        ${linksHtml([{ d: { title: "Holy Family Secondary School", href: "https://holyfamilyss.github.io", kind: "site" } }, { d: { title: "St. Austin's High School", href: "https://staustinhighschool.github.io/", kind: "site" } }], "")}
        Would you like me to help you <b>plan yours</b>? Just 4 quick questions, and Mr. Paul gets everything he needs for an accurate quote.`,
      chips: ["Start my request", "How long does it take?", "How does it work?", "See demos"]
    },
    {
      id: "reportcard", flow: "reportcard",
      keys: ["report card", "reportcard", "report cards", "marks", "grading", "results", "school management", "position", "positions", "termly report", "assessment", "marksheet", "mark sheet"],
      answer: () => `The <b>School Report Card System</b> takes the pain out of every term: teachers enter marks once, and it calculates <b>grades, averages and class positions</b>, then prints neat report cards. That saves hours of manual work and avoids errors. It's <b>already in use in schools</b>. 📊
        ${linksHtml([{ d: { title: "Watch the demo video", href: "https://youtu.be/sLqU85XLha0", kind: "video" } }], "")}
        Tell me a bit about your school, and I'll check how it fits. Shall we start?`,
      chips: ["Start my request", "How does it work?", "Websites", "Training"]
    },
    {
      id: "training", flow: "training",
      keys: ["training", "train", "trainer", "boot camp", "bootcamp", "workshop", "teach", "lesson", "course", "class", "coding", "programming", "internet safety", "staff training", "seminar", "computer skills", "ms office", "microsoft office"],
      answer: () => `Mr. Paul runs <b>practical, hands-on ICT training</b>: computer skills, MS Office (Word, Excel, PowerPoint), coding, web design, AI tools and internet safety. It's tailored for <b>students, teachers, office staff or beginners</b>, at your school or organisation, or as a holiday boot camp. 🎓<br><br>Being a teacher, he makes tech <b>simple and fun</b>, not scary.<br><br>Who is the training for? I can help you shape the right programme.`,
      chips: ["Start my request", "Holiday work", "ICT Academy"]
    },
    {
      id: "network", flow: "network",
      keys: ["network", "networking", "wifi", "wi-fi", "router", "switch", "lan", "internet", "cabling", "it support", "repair", "computer problem", "server", "maintenance", "access point", "slow internet", "connectivity", "signal", "dropping", "keeps dropping", "disconnect", "disconnecting", "no internet", "internet is slow", "wifi is slow"],
      answer: () => `Mr. Paul designs and installs <b>reliable LAN and Wi-Fi networks</b>: cabling, routers, switches and access points, set up so every room gets a strong signal. He also offers <b>IT support and maintenance</b>, and manages a full school network day to day. 📶<br><br>Is this a <b>new setup</b> or a <b>problem to fix</b> (slow, patchy or dropping Wi-Fi)?`,
      chips: ["Start my request", "How does it work?", "Services"]
    },
    {
      id: "livestream", flow: "livestream",
      keys: ["livestream", "live stream", "stream", "streaming", "youtube", "broadcast", "event", "church", "gala", "graduation", "mass", "wedding", "burial", "funeral", "conference", "go live", "facebook live"],
      answer: () => `Mr. Paul <b>livestreams events</b> so family and friends anywhere can watch: school events, graduations, church services and sports galas, with branded posters to promote them. 🎥
        ${linksHtml([{ d: { title: "Watch his past livestreams", href: "https://www.youtube.com/@Paul_Ssekanaabi/streams", kind: "video" } }], "")}
        What's the event, and when is it? Let's check the details together.`,
      chips: ["Start my request", "Design", "How does it work?"]
    },
    {
      id: "design", flow: "design",
      keys: ["design", "graphic", "graphics", "poster", "logo", "banner", "flyer", "brand", "branding", "social media graphic", "artwork", "invitation", "card design", "certificate"],
      answer: () => `Mr. Paul designs <b>logos, posters, banners, flyers, certificates and social media graphics</b> that look professional and get attention. 🎨 The livestream posters and the ICT Academy banner on this site are his own work.<br><br>What would you like designed?`,
      chips: ["Start my request", "Websites", "See demos"]
    },
    {
      id: "pricing",
      priority: 2,
      keys: ["price", "prices", "pricing", "cost", "costs", "how much", "charge", "charges", "fee", "fees", "quote", "quotation", "budget", "rate", "rates", "affordable", "cheap", "expensive", "payment", "pay"],
      answer: q => {
        const tp = topicFrom(q) || state.topic; if (tp) state.topic = tp;
        const f = tp && FLOWS[tp];
        if (f) return `Fair question! 💰 The cost of a <b>${f.name}</b> depends on ${f.priceFactors}. Mr. Paul prices every job fairly, according to what <b>you</b> actually need, so you don't pay for extras you don't want.<br><br>Answer a few quick questions and he'll have everything for an <b>accurate quote</b>. Ready?`;
        return `Fair question! 💰 Mr. Paul prices every job according to what you actually need, so there's no one-size-fits-all price list.<br><br><b>What would you like a quote for?</b> I'll ask a few quick questions so the quote is accurate.`;
      },
      chips: () => state.topic && FLOWS[state.topic] ? ["Start my request", "How does it work?"] : ["Websites", "Report cards", "Training", "Networks", "Livestreaming", "Design"]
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
      chips: ["Holiday work", "ICT Academy", "Start a training request"]
    },
    {
      id: "unavailable",
      priority: 20,
      keys: ["not online", "offline", "not replying", "no reply", "not reply", "t reply", "t replied", "t respond", "t answer", "not responding", "no response", "not answering", "not picking", "taking long", "taking longer", "too long", "long time", "still waiting", "waiting", "delay", "delayed", "busy", "unavailable", "not available", "on his behalf", "help me instead", "ignored", "ignoring", "left on read", "blue ticks", "not active", "nowadays", "these days", "lately", "slow to reply", "slow in replying", "late reply", "replies late", "long to reply", "taking so long", "takes long", "why is he slow", "why the delay", "why delay", "where is he", "where is mr paul", "is he busy", "so busy", "not available nowadays", "hard to reach", "cant reach", "can t reach"],
      answer: () => {
        // Charity Run notice: shown until the end of 26 Dec 2026, then the normal "wait / call" reply returns
        if (CHARITY_SEASON()) return `Sorry about that, my dear! 🙏 Mr. Paul is currently working tirelessly in preparation for the upcoming <b>Kawanda Charity Run</b>, scheduled for <b>26th December 2026</b>! 🏃🏾‍♂️<br><br>You can please check up on him a little later, and you are also <b>warmly invited to participate</b> in the Charity Run! 🎉`;
        return unavailableAnswer();
      },
      chips: () => CHARITY_SEASON() ? ["What is the Charity Run?", "How much is a kit?", "Who do I contact about the run?"] : ["Call Mr. Paul", "Leave my details", "See demos", "Services"]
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
      id: "aud_school",
      priority: -2,
      keys: ["for my school", "my school", "our school", "a school", "i am a school", "headteacher", "head teacher", "director of studies", "dos", "school owner", "bursar", "principal", "deputy"],
      answer: () => `Schools are Mr. Paul's speciality. 🏫 He has worked <b>inside schools</b> as a teacher, class teacher and Director of Studies, so he understands your term deadlines, reports and staff realities.<br><br>What schools ask him for most:
        <ol><li>📊 <b>Report card system</b>: end-of-term reports done in a fraction of the time</li><li>🌐 <b>School website</b>: admissions, news and a professional image for parents</li><li>🎓 <b>Staff ICT training</b>: confident, productive teachers</li><li>📶 <b>Wi-Fi &amp; network</b>: reliable internet across classrooms and offices</li><li>🎥 <b>Livestreams</b> of graduations, galas and prayer days</li></ol>
        What's the <b>biggest challenge</b> at your school right now?`,
      chips: ["Report cards", "Websites", "Training", "Networks", "Livestreaming"]
    },
    {
      id: "aud_business",
      priority: -2,
      keys: ["for my business", "my business", "my company", "our company", "my shop", "my organisation", "my organization", "ngo", "startup", "small business", "entrepreneur", "my church", "our church", "ministry"],
      answer: () => `Love it! 🏢 For businesses, churches and organisations, Mr. Paul helps you <b>look professional and work smarter</b>:
        <ul><li>🌐 A <b>website</b> that brings in customers and builds trust</li><li>🎨 <b>Logo, posters &amp; branding</b> that stand out</li><li>📶 <b>Office Wi-Fi, networks &amp; IT support</b></li><li>🎥 <b>Livestreams</b> of launches, services and events</li><li>🎓 <b>Staff training</b> in computers, Excel and AI tools</li></ul>
        What does your business do, and what would help it most right now?`,
      chips: ["Websites", "Design", "Networks", "Training"]
    },
    {
      id: "aud_learner",
      priority: -2,
      keys: ["for a learner", "for my child", "my child", "my son", "my daughter", "i am a student", "im a student", "i am a learner", "parent", "pupil", "for myself", "learn computer", "learn coding", "beginner"],
      answer: () => `Wonderful, learning ICT is one of the best investments today! 🎓 Here's what's available:
        <ul><li>📚 <b>Free holiday work</b> for Cambridge Year 1–11, Uganda P1–P7 and S1–S6</li><li>🧑🏾‍💻 <b>Mr. Paul ICT Academy</b>: Word, Excel, PowerPoint, web design, WordPress, PHP &amp; MySQL, AI tools and design</li><li>🏕️ <b>Holiday boot camps</b>: practical, hands-on and fun</li></ul>
        Which <b>class and curriculum</b> is the learner in? For example, <i>Year 5</i>, <i>P4</i> or <i>S2</i>.`,
      chips: ["Holiday work", "ICT Academy", "Training"]
    },
    {
      id: "aud_explore",
      priority: -2,
      keys: ["just exploring", "just looking", "browsing", "just checking", "curious", "nothing much"],
      answer: () => `You're very welcome to look around! 😊 Here are the highlights worth a minute of your time:`
        + linksHtml(DEMO_LINKS.slice(0, 4).map(d => ({ d })), "") + `If anything sparks an idea, just ask me. I'm happy to talk it through.`,
      chips: ["About Mr. Paul", "Services", "Projects"]
    },
    {
      id: "faq_time",
      priority: 2,
      keys: ["how long", "how soon", "duration", "time frame", "timeframe", "timeline", "turnaround", "deadline", "when can", "how fast", "urgent", "urgently", "asap", "by when", "take long"],
      answer: q => {
        const tp = topicFrom(q) || state.topic; if (tp) state.topic = tp; const f = tp && FLOWS[tp];
        return `⏱️ ${f ? `For a <b>${f.name}</b>, the timing depends on ${f.timeFactors}.` : "It depends on the size of the job and how ready your materials are."} Mr. Paul confirms a realistic timeline <b>before</b> starting, so there are no surprises.<br><br>Got a deadline? Tell me, and I'll include it in your request so he can confirm whether it's possible. 🙌`;
      },
      chips: () => state.topic && FLOWS[state.topic] ? ["Start my request", "How does it work?"] : ["Services", "Get a quote"]
    },
    {
      id: "faq_process",
      priority: 2,
      keys: ["how does it work", "how it works", "process", "procedure", "steps", "how do we start", "how to start", "get started", "next step", "next steps", "what next", "how do i start", "how do i begin"],
      answer: q => {
        const tp = topicFrom(q) || state.topic; if (tp) state.topic = tp; const f = tp && FLOWS[tp];
        return `Here's how working with Mr. Paul goes${f ? ` for a <b>${f.name}</b>` : ""} 👇
          <ol><li><b>Tell us what you need.</b> I'll help you right here with a few quick questions.</li><li><b>Mr. Paul reviews it</b> and confirms the plan, timeline and quote with you.</li><li><b>He gets to work</b> and keeps you updated, with your feedback along the way.</li><li><b>Launch &amp; handover.</b> He shows you how to use it and stays available for support.</li></ol>
          Step 1 takes about a minute. Shall we start?`;
      },
      chips: () => state.topic && FLOWS[state.topic] ? ["Start my request", "How long does it take?"] : ["Websites", "Report cards", "Training", "Networks"]
    },
    {
      id: "faq_remote",
      priority: 1,
      keys: ["remote", "remotely", "online", "outside uganda", "abroad", "another country", "other country", "kenya", "tanzania", "rwanda", "virtually", "zoom", "far", "upcountry", "your location", "come to"],
      answer: () => `Good question! 🌍 <b>Websites, design work and many trainings</b> can be done fully online, so distance isn't a barrier. <b>On-site jobs</b> like networks, Wi-Fi and livestreams depend on where you are. Mention your location in your request and Mr. Paul will tell you what's possible.`,
      chips: ["Services", "Start my request"]
    },
    {
      id: "faq_trust",
      priority: 1,
      keys: ["trust", "reliable", "legit", "genuine", "proof", "reviews", "testimonials", "references", "track record", "is he good", "why should i trust", "can i trust", "evidence", "credible"],
      answer: () => `Totally fair to ask! ✅ Here's the evidence, so you can judge for yourself:
        <ul><li>🌐 Live school websites he built</li><li>📊 A report card system <b>in real use</b> in schools (demo video below)</li><li>🎥 Public livestreams on his YouTube channel</li><li>🎓 Years teaching ICT in <b>Cambridge &amp; National</b> curricula, and service as Director of Studies</li></ul>` + linksHtml(DEMO_LINKS.slice(0, 4).map(d => ({ d })), ""),
      chips: ["About Mr. Paul", "Start my request", "Services"]
    },
    {
      id: "small_how",
      keys: ["how are you", "how r u", "how are u", "hows it going", "how is it going", "whats up", "sup", "how do you do", "how have you been"],
      answer: () => `I'm doing great, thanks for asking! 😊 Always happy when someone stops by. How can I make your day easier: a <b>website</b>, <b>school system</b>, <b>training</b>, or something else on your mind?`,
      chips: ["Services", "For my school", "For my business"]
    },
    {
      id: "small_joke",
      keys: ["joke", "funny", "make me laugh", "something funny"],
      answer: () => [
        "Why did the computer go to school? 🏫 To improve its <b>byte</b>-size knowledge! 😄",
        "Why was the Wi-Fi so calm? 📶 It had a <b>strong connection</b> with its feelings. 😄",
        "Why did the student bring a ladder to ICT class? 🪜 To reach the <b>cloud</b>! ☁️😄"
      ][Math.floor(Math.random() * 3)] + "<br><br>Now, how can I help you today?",
      chips: ["Services", "Holiday work"]
    },
    {
      id: "small_praise",
      priority: 3,
      keys: ["you are smart", "youre smart", "good bot", "impressive", "amazing", "love this", "beautiful site", "nice website", "nice site", "beautiful website", "great site", "wow", "brilliant", "genius", "well done"],
      answer: () => `Thank you, that means a lot! 🙏 Mr. Paul designed and built this whole site himself, animations and me included. 😊<br><br>Would you like a website or system <b>like this</b> for your school or business?`,
      chips: ["Yes, a website", "Services", "Just exploring"]
    },
    {
      id: "small_bad",
      keys: ["boring", "useless", "stupid", "not helpful", "you dont understand", "you do not understand", "rubbish", "nonsense", "dumb"],
      answer: () => `Sorry, it sounds like I missed the mark there. 🙏 Let me try again: could you tell me <b>what you're trying to achieve</b> in a sentence or two? For example, <i>"I need my school's reports done faster"</i> or <i>"I want a logo for my shop"</i>. I'll take it from there.`,
      chips: ["Services", "For my school", "For my business"]
    },
    {
      id: "small_maker",
      keys: ["who made you", "who built you", "who created you", "who built this", "who made this site", "who designed this", "who designed this site"],
      answer: () => `Mr. Paul designed and built this website, and me too! 🛠️ It shows what he can build for you: animations, a smart assistant, and fast pages that work well on phones.<br><br>Want something like it?`,
      chips: ["Yes, a website", "Services"]
    },
    {
      id: "charity_about",
      priority: 4,
      keys: ["charity run", "kawanda charity run", "kawanda run", "kawanda", "charity", "the run", "fun run", "marathon", "race", "what is the charity run", "when is the run", "when is the charity run", "where is the run", "join the run", "join the charity run", "how do i join", "take part in the run", "register for the run", "run registration", "sign up for the run", "can i join the run", "can i run", "participate in the run"],
      answer: () => `🏃🏾‍♂️ The <b>Kawanda Charity Run</b> takes place on <b>26th December 2026</b>, and everyone is warmly invited to take part! 🎉<br><br>Would you like to know about the <b>kits</b>, or who to <b>contact</b> to join?`,
      chips: ["How much is a kit?", "Who do I contact about the run?"]
    },
    {
      id: "charity_kit",
      priority: 6,
      keys: ["kit", "kits", "run kit", "running kit", "adult kit", "adult kits", "t shirt", "tshirt", "jersey", "how much is a kit", "kit price", "price of the kit", "cost of the kit", "how much is the run", "how much to join", "how much to participate", "run registration fee", "entry fee", "fee for the run", "run requirements", "requirements for the run", "what do i need for the run", "what should i bring for the run", "charity run requirements", "kids kit", "kids kits", "kit for kids", "kits for kids", "children kit", "children kits", "kit for children", "child kit", "kid kit", "kids run", "children run", "can kids run", "can children run", "can kids join", "can children join"],
      answer: () => `👕 Charity Run kits:<ul><li>🧑🏾 <b>Adults: UGX 25,000</b></li><li>🧒🏾 <b>Kids: UGX 20,000</b></li></ul>For any other questions about the run's requirements, the overall manager will gladly help.`,
      chips: ["Who do I contact about the run?", "What is the Charity Run?"]
    },
    {
      id: "charity_contact",
      priority: 6,
      keys: ["who do i contact about the run", "contact about the run", "contact for the run", "charity run contact", "charity run number", "run contact", "run organiser", "run organizer", "organiser of the run", "organizer of the run", "overall manager", "run manager", "who is in charge of the run", "who is organising", "who is organizing", "who do i call about the run", "call about the run", "number for the run", "where do i get a kit", "where can i get a kit", "buy a kit", "get a kit"],
      answer: () => `📞 For questions about the Charity Run, call the <b>overall manager</b> on <a href="tel:+256706302267"><b>0706 302 267</b></a>. 🙌`,
      chips: ["How much is a kit?", "What is the Charity Run?"]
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
    "Uganda Secondary": "uganda secondary holiday work", "How answers work": "holiday answers",
    "For my school": "for my school", "For my business": "for my business", "For a learner": "for a learner",
    "Just exploring": "just exploring", "How long does it take?": "how long", "How does it work?": "how does it work",
    "What do you offer?": "services", "Start my request": "__flow", "Yes, a website": "__flow:website",
    "Start a training request": "__flow:training"
  };

  const norm = s => s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

  // which service is this message about? ("how long does a website take?")
  function topicFrom(text) {
    const t = ` ${norm(text || "")} `;
    let best = null, bs = 0;
    for (const it of KB) if (it.flow) {
      const sc = it.keys.reduce((a, k) => a + (t.includes(` ${k} `) ? 2 : 0), 0);
      if (sc > bs) { bs = sc; best = it.flow; }
    }
    return best;
  }
  const CHARITY_SEASON = () => new Date() < new Date(2026, 11, 27); // until the end of 26 Dec 2026
  let lastScore = 0;
  function match(text) {
    const t = ` ${norm(text)} `;
    lastScore = 0;
    const afterRunTalk = /^charity/.test(state.lastIntentId || "") || (state.lastIntentId === "unavailable" && CHARITY_SEASON());
    if (afterRunTalk && /\b(kids?|children|child|junior|juniors|youth|young ones|adults?|price|prices|how much|cost)\b/.test(t)) {
      lastScore = 9; return KB.find(k => k.id === "charity_kit");   // "and for kids?" after a Charity Run answer
    }
    if (classRef(text)) { lastScore = 9; return KB.find(k => k.id === "holiday"); }
    const toks = norm(text).split(" ").filter(w => w.length >= 4);
    const wantsSomething = NEED_RE.test(norm(text));
    let best = null, bestScore = 0;
    for (const intent of KB) {
      let score = 0;
      for (const k of intent.keys) {
        if (t.includes(` ${k} `)) score += 2 + k.split(" ").length;      // whole word / phrase
        else if (k.length > 4 && t.includes(k)) score += 1;                // partial (e.g. "websites")
        else if (k.length >= 5 && !k.includes(" ") &&                      // small typo, e.g. "websit", "netwrk"
          toks.some(w => w[0] === k[0] && lev(w, k) <= (k.length >= 8 ? 2 : 1))) score += 2;
      }
      // greetings/thanks only win when nothing more specific matched
      if ((intent.id === "greet" || intent.id === "thanks") && score) score = 1;
      if (score && intent.priority) score = Math.max(1, score + intent.priority);
      if (score && intent.flow && wantsSomething) score += 6; // "I need a website for my school" is about the website
      if (intent.id === "holiday" && /\b(answer|answers|holiday|marking guide)\b/.test(t)) score += 6; // "how much are the answers?"
      if (score > bestScore) { bestScore = score; best = intent; }
    }
    lastScore = bestScore;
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
      stage: c.n <= 6 ? "Cambridge Primary Computing" : c.n <= 9 ? "Cambridge Lower Secondary Computing" : "Cambridge IGCSE"
    };
    if (c.cur === "pri") return { label: `Uganda Primary ${c.n} (P${c.n})`, file: `primary/P${c.n}-Computer.pdf`, anchor: `p${c.n}`, stage: "Uganda Primary Computer" };
    return { label: `Uganda Senior ${c.n} (S${c.n})`, file: `holiday/S${c.n}-ICT.pdf`, anchor: `s${c.n}`, stage: `Uganda ${c.n <= 4 ? "O-Level" : "A-Level"} ICT` };
  }
  const fileCache = {};
  async function fileExists(path) {
    if (location.protocol === "file:") return true;
    if (path in fileCache) return fileCache[path];
    try { const r = await fetch(path, { method: "HEAD", cache: "no-cache" }); fileCache[path] = r.ok; }
    catch (e) { fileCache[path] = true; }
    return fileCache[path];
  }
  const answersBtn = label => waBtn("Get answers on WhatsApp", `Hello Mr. Paul, I need help with the answers for ${label} holiday work. My name is: `);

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
        ✅ <b>Need the answers?</b> Attempt the questions first, then tap below. Mr. Paul will reply on WhatsApp, guide you through the details and send them.
        <div class="mpai-actions">${answersBtn(info.label)}</div>
        <a href="${ACADEMY}#${info.anchor}">See it on the Academy page →</a>`;
    }
    if (/\b(answer|answers|price|cost|how much|pay|marking)\b/.test(t)) {
      return `✅ <b>Holiday work answers</b> are shared personally by Mr. Paul on WhatsApp. He'll reply, guide you through the details and send the answers for your class.<br><br>
        Tell me your class (for example <i>Year 5</i>, <i>P4</i> or <i>S2</i>) and I'll give you the PDF and a ready-made answers request. 😊`;
    }
    if (/cambridge|igcse/.test(t)) {
      return `🎓 <b>Cambridge holiday work</b> is available for <b>Year 1 to Year 11</b>:
        <div class="mpai-pdfs">${Array.from({ length: 11 }, (_, k) => `<a href="${ACADEMY}#year${k + 1}">Y${k + 1}</a>`).join("")}</div>
        Answers are available from Mr. Paul on WhatsApp.<br>Which year are you in? Just type it, for example <i>Year 5</i>.`;
    }
    if (/primary/.test(t)) {
      return `🧒🏾 <b>Uganda Primary Computer</b> holiday work, <b>P1 to P7</b>:
        <div class="mpai-pdfs">${Array.from({ length: 7 }, (_, k) => `<a href="${ACADEMY}#p${k + 1}">P${k + 1}</a>`).join("")}</div>
        Answers are available from Mr. Paul on WhatsApp. Which class are you in?`;
    }
    if (/secondary|senior|uganda|national/.test(t)) {
      return `📚 <b>Uganda Secondary ICT</b> holiday work, <b>S1 to S6</b>:
        <div class="mpai-pdfs">${[1, 2, 3, 4, 5, 6].map(n => `<a href="holiday/S${n}-ICT.pdf" target="_blank" rel="noopener">S${n}</a>`).join("")}</div>
        Answers are available from Mr. Paul on WhatsApp. Tap your class to download, or tell me your class for an answers request.`;
    }
    return `📚 Free holiday work is available for <b>three curricula</b>:
      <ul><li>🎓 <b>Cambridge</b>: Year 1 to Year 11</li><li>🧒🏾 <b>Uganda Primary</b>: P1 to P7</li><li>🇺🇬 <b>Uganda Secondary</b>: S1 to S6</li></ul>
      Need the answers? Mr. Paul shares them personally on WhatsApp.<br>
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

  /* ================================================================
     Needs interview: asks a few questions, then hands Mr. Paul a
     complete, ready-to-quote request (no more "send me details").
  ================================================================ */
  const NAMEQ = { q: "Lastly, what's your <b>name</b>, and the name of your school or business? 😊", label: "Name", chips: [] };
  const FLOWS = {
    website: {
      name: "website", emoji: "🌐",
      priceFactors: "the number of pages, the features you need (forms, galleries, online admissions…) and whether you need a domain and hosting",
      timeFactors: "the number of pages and how ready your content (text, photos, logo) is",
      qs: [
        { q: "Who is the website for? 🏷️", label: "For", chips: ["A school", "A business", "A church / NGO", "Personal / portfolio"], detect: /\b(school|church|business|company|ngo|shop|personal|portfolio|hotel|clinic|hospital|restaurant|organi[sz]ation|ministry)\b/, seen: v => `I see it's for a <b>${v}</b>.` },
        { q: "What should it include? For example news, admissions, a gallery, online forms, a shop or staff pages.", label: "Features", chips: ["News & gallery", "Admissions & forms", "Online shop", "Not sure yet"] },
        { q: "Do you already have a <b>domain name, logo and content</b> (text &amp; photos)? And when would you like it live?", label: "Ready materials / timing", chips: ["I have some", "Starting from scratch", "Not sure"] },
        NAMEQ
      ]
    },
    reportcard: {
      name: "report card system", emoji: "📊",
      priceFactors: "the number of learners and classes, your curriculum and grading rules, and any custom features",
      timeFactors: "your grading rules and how your class lists are organised",
      qs: [
        { q: "Which <b>curriculum and levels</b> does your school run? 📚", label: "Curriculum", chips: ["Uganda Primary", "Uganda Secondary", "Cambridge", "Both"] },
        { q: "Roughly how many <b>learners and classes</b>?", label: "Size", chips: ["Under 300", "300–800", "800+"] },
        { q: "How are reports done <b>right now</b>?", label: "Current method", chips: ["By hand", "Excel sheets", "Another system"] },
        NAMEQ
      ]
    },
    training: {
      name: "training programme", emoji: "🎓",
      priceFactors: "the number of participants, the topics, the duration and the venue",
      timeFactors: "the topics and the number of sessions you'd like",
      qs: [
        { q: "Who is the training for, and about <b>how many people</b>? 👥", label: "Participants", chips: ["Teachers / staff", "Students", "Office team", "Beginners"] },
        { q: "Which <b>topics</b> would you like covered?", label: "Topics", chips: ["MS Office & Excel", "Coding / web design", "AI tools", "Internet safety"] },
        { q: "<b>Where and when</b> would you like it? (on-site, online, during the holidays…)", label: "Where / when", chips: ["On-site", "Online", "During holidays"] },
        NAMEQ
      ]
    },
    network: {
      name: "network / Wi-Fi job", emoji: "📶",
      priceFactors: "the size of the building(s), the number of users and devices, and the equipment needed",
      timeFactors: "the size of the area and whether equipment is already available",
      qs: [
        { q: "Is this a <b>new installation</b> or <b>fixing an existing</b> network? 📶", label: "Type of job", chips: ["New installation", "Fix / improve existing", "Ongoing IT support"], detect: /\b(slow|dropping|drops|fix|repair|not working|weak|new installation|new setup)\b/, seen: v => `Got it, the network is <b>${v}</b>. Let's sort that out. 💪`, value: v => /new/.test(v) ? "New installation" : `Fix existing (${v})` },
        { q: "What kind of place is it, and <b>how big</b>? (rooms, floors, buildings)", label: "Place / size", chips: ["School", "Office", "Home", "Several buildings"] },
        { q: "Roughly how many <b>users or devices</b> need to connect?", label: "Users / devices", chips: ["Under 20", "20–100", "100+"] },
        NAMEQ
      ]
    },
    livestream: {
      name: "livestream", emoji: "🎥",
      priceFactors: "the length of the event, the location, and extras like promo posters",
      timeFactors: "your event date, so booking early is best",
      qs: [
        { q: "What's the <b>event</b>, and on what <b>date</b>? 🎥", label: "Event", chips: ["Graduation", "Church service", "Sports gala", "Wedding / other"], detect: /\b(graduation|wedding|burial|funeral|church service|mass|gala|conference|launch|concert|prayer day|sports day)\b/, seen: v => `A <b>${v}</b>, wonderful!` },
        { q: "<b>Where</b> will it take place, and is there internet at the venue?", label: "Venue", chips: ["Internet available", "No internet", "Not sure"] },
        { q: "Where should it <b>stream</b>, and do you need a <b>promo poster</b> too?", label: "Platform / extras", chips: ["YouTube", "Facebook", "Both + poster"] },
        NAMEQ
      ]
    },
    design: {
      name: "design project", emoji: "🎨",
      priceFactors: "the type and number of designs, and how many revisions you need",
      timeFactors: "the number of designs and how quickly you can give feedback",
      qs: [
        { q: "What would you like <b>designed</b>? 🎨", label: "Design", chips: ["Logo", "Poster / flyer", "Banner", "Certificates"], detect: /\b(logo|poster|flyer|banner|certificates?|invitation|business card|brochure|t shirt)\b/, seen: v => `A <b>${v}</b>, great choice!` },
        { q: "What is it <b>for</b>? Any colours, wording or style in mind?", label: "Purpose / style", chips: ["I have ideas", "Surprise me"] },
        { q: "<b>When</b> do you need it?", label: "Deadline", chips: ["This week", "Within a month", "Flexible"] },
        NAMEQ
      ]
    }
  };
  const ACKS = ["Got it 👍", "Perfect 👌", "Noted ✍️", "Great 🙌", "Nice, thanks! 😊"];
  const NEED_RE = /\b(need|needs|want|wants|looking for|interested|build|make|create|set up|setup|install|book|hire|get me|would like|i d like|id like|require|plan|help me|do for me|can you do|can he do|quote for)\b/;

  function flowQuestion() {
    const f = FLOWS[state.flow.id], q = f.qs[state.flow.step];
    return { html: `<b>Q${state.flow.step + 1} of ${f.qs.length}.</b> ${q.q}`, chips: [...q.chips, "Skip"], answerChips: true };
  }
  function startFlow(id, text) {
    const f = FLOWS[id];
    state.flow = { id, step: 0, answers: [] };
    state.topic = id;
    // if they already said who it's for ("a website for my school"), don't ask again
    const first = f.qs[0];
    let pre = "";
    if (text && first.detect) {
      const m = norm(text).match(first.detect);
      if (m) { state.flow.answers.push([first.label, first.value ? first.value(m[1]) : m[1]]); state.flow.step = 1; pre = " " + first.seen(esc(m[1])); }
    }
    const nq = flowQuestion();
    return { html: `Let's plan your <b>${f.name}</b>! ${f.emoji}${pre} Just ${f.qs.length - state.flow.step} quick questions. Type <i>skip</i> for anything you're unsure of, or <i>cancel</i> to stop.<br><br>${nq.html}`, chips: nq.chips, answerChips: true };
  }
  function flowAnswer(text) {
    const f = FLOWS[state.flow.id];
    const q = f.qs[state.flow.step];
    const skipped = /^(skip|not sure|idk|i don t know|dont know|no idea|-)$/i.test(norm(text));
    state.flow.answers.push([q.label, skipped ? "(not sure yet)" : text]);
    state.flow.step++;
    if (state.flow.step < f.qs.length) {
      const nq = flowQuestion();
      return { html: `${ACKS[Math.floor(Math.random() * ACKS.length)]}<br><br>${nq.html}`, chips: nq.chips, answerChips: true };
    }
    // finished: summary + ready-made message
    const ans = state.flow.answers;
    state.flow = null;
    const name = (ans.find(a => a[0] === "Name") || [])[1];
    const callName = n => { const w = n.split(",")[0].trim().replace(/^(i m|i'm|i am|im|my name is|this is|it s|it's|name)\s*:?\s+/i, "").split(/\s+/); return /^(mr|mrs|ms|miss|dr|madam|sir|rev|pastor|fr|eng|hon|prof)\.?$/i.test(w[0]) && w[1] ? `${w[0]} ${w[1]}` : w[0]; };
    const lines = ans.filter(a => a[0] !== "Name").map(([l, v]) => `• ${l}: ${v}`).join("\n");
    const msg = `Hello Mr. Paul, I'd like a ${f.name}. Here are my details (via Mr. Paul AI on your website):\n${lines}\n${name && name !== "(not sure yet)" ? `Name: ${name}` : ""}`.trim();
    return {
      html: `Excellent${name && name !== "(not sure yet)" ? `, ${esc(callName(name))}` : ""}! 🎉 Here's your request summary 📋
        <ul class="mpai-sum"><li><b>Service:</b> ${f.emoji} ${f.name}</li>${ans.map(([l, v]) => `<li><b>${l}:</b> ${esc(v)}</li>`).join("")}</ul>
        That's everything Mr. Paul needs to confirm the <b>plan, timeline and an accurate quote</b>. Send it with one tap:
        <div class="mpai-actions">${waBtn("Send to Mr. Paul", msg)}${smsBtn(msg)}</div>
        You're in good hands. 💙 Anything else I can help you with meanwhile?`,
      chips: ["How does it work?", "How long does it take?", "See demos", "Services"]
    };
  }

  /* ---------- understanding: typo-tolerant word matching ---------- */
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  /* ---------- when nothing matches: clarify instead of sending away ---------- */
  function clarify(text) {
    state.misses = (state.misses || 0) + 1;
    const t = norm(text);
    const general = /^(what|who|when|where|why|which|is|are|does|do|can)\b/.test(t) && !/\b(you|he|mr|paul|your|his)\b/.test(t);
    let html = general
      ? `Hmm, that one's outside what I know. 🤔 I'm focused on <b>Mr. Paul's services</b>, the <b>ICT Academy</b> and <b>holiday work</b>.<br><br>But if it's related to <b>technology, a school or a business need</b>, tell me a bit more about your situation and I'll find the right solution with you.`
      : `I want to be sure I understand you correctly. 🤔 Could you tell me a little more about <b>what you'd like to achieve</b>?<br><br>For example: <i>"Our school reports take too long"</i>, <i>"I need a logo"</i> or <i>"Our Wi-Fi is slow"</i>. Or pick a topic below.`;
    if (state.misses >= 2) {
      html += `<br><br>Or if you prefer, I can pass your question <b>exactly as you wrote it</b> to Mr. Paul himself:
        <div class="mpai-actions">${waBtn("Ask Mr. Paul directly", `Hello Mr. Paul, I have a question from your website: ${text}`)}</div>`;
    }
    return { html, chips: ["What do you offer?", "For my school", "For my business", "Holiday work"] };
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
  .mpai-h { margin: 12px 0 2px; font-weight: 800; color: #fff; }
  .mpai-msg .b ol { margin: 8px 0; padding-left: 20px; } .mpai-msg .b ol li { margin: 5px 0; }
  .mpai-sum { margin: 10px 0 !important; padding: 10px 12px !important; border-radius: 12px; background: rgba(56,214,255,.08); border: 1px solid rgba(56,214,255,.25); }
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
  const state = { awaitingBrief: false, queued: [], flow: null, topic: null, misses: 0 };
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
  function setChips(list, asAnswers) {
    chipsEl.innerHTML = "";
    (list || []).forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = c; b.style.animationDelay = `${i * 0.05}s`;
      b.addEventListener("click", () => asAnswers ? send(c) : send(c, CHIP_MAP[c] || c));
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
  // messages sent while Mr. Paul AI is still replying wait their turn instead of being lost
  let queue = Promise.resolve();
  function send(shown, query) {
    const text = (shown || "").trim();
    if (!text) return;
    queue = queue.then(() => reply(text, query)).catch(() => { busy = false; });
  }
  async function reply(text, query) {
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

    let answerChips = false;
    const q = query || text;
    const nt = norm(text);
    const flowCmd = query && query.startsWith("__flow") ? (query.split(":")[1] || state.topic || "") : null;

    if (flowCmd !== null) {
      // "Start my request" chip
      state.awaitingBrief = false;
      if (FLOWS[flowCmd]) ({ html, chips, answerChips } = startFlow(flowCmd));
      else { html = `Happy to help you get started! 🙌 <b>What would you like to request?</b>`; chips = ["Websites", "Report cards", "Training", "Networks", "Livestreaming", "Design"]; }
    } else if (state.flow && query === undefined) {
      // in the middle of a needs interview
      if (/^(cancel|stop|exit|quit|never ?mind|forget it)\b/.test(nt)) {
        state.flow = null;
        html = `No problem, I've stopped the request. 👍 What else can I help you with?`;
        chips = ["What do you offer?", "Holiday work", "Contact"];
      } else if (/\?\s*$/.test(text) && intent && lastScore >= 5 && !["greet", "thanks"].includes(intent.id)) {
        // a side question: answer it, then return to the interview
        const side = await intent.answer(q);
        const nq = flowQuestion();
        html = `${side}<br><br>↩️ <b>Back to your request:</b> ${nq.html}`;
        chips = nq.chips; answerChips = true;
      } else {
        ({ html, chips, answerChips } = flowAnswer(text));
      }
    } else if (state.awaitingBrief && query === undefined) {
      // after "Leave my details", whatever the visitor types next is their details (chips still work normally)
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
        chips = intent ? (typeof intent.chips === "function" ? intent.chips() : intent.chips) : ["What do you offer?", "Contact"];
      } else if (state.lastFlowIntent && FLOWS[state.lastFlowIntent] && query === undefined && lastScore <= 2 && nt.length > 1 && !(found.length && found[0].s >= 6)) {
        // a reply to the question at the end of a service answer ("new setup or fix?") → continue as an interview
        const id = state.lastFlowIntent;
        startFlow(id, state.lastUserText);
        ({ html, chips, answerChips } = flowAnswer(text));
        html = `Thanks, that helps! Let's get the full picture for your <b>${FLOWS[id].name}</b> ${FLOWS[id].emoji}<br><br>` + html.replace(/^[^<]*<br><br>/, "");
      } else if (intent && intent.flow && query === undefined && (NEED_RE.test(nt) || intent.flow === state.lastFlowIntent)) {
        // "I need a website for my school", or a second message on the same topic → go straight to planning it
        state.misses = 0;
        ({ html, chips, answerChips } = startFlow(intent.flow, intent.flow === state.lastFlowIntent ? `${state.lastUserText} ${text}` : text));
      } else if (intent) {
        state.misses = 0;
        if (intent.flow) state.topic = intent.flow;
        html = (await intent.answer(q)) + ctaHtml(intent.cta);
        // add exact matching pages, demos or PDFs from the site that the answer didn't already link
        if (!["greet", "thanks", "ai", "unavailable", "call", "brief", "demos", "holiday", "services"].includes(intent.id) && !intent.id.startsWith("small") && !intent.id.startsWith("faq") && !intent.id.startsWith("aud")) {
          const bare = h => h.replace(location.origin + "/", "").replace(/\/$/, "");
          const extra = found.filter(r => r.s >= 5 && !html.includes(bare(r.d.href))).slice(0, 2);
          html += linksHtml(extra, "📍 Also on this site:");
        }
        chips = typeof intent.chips === "function" ? intent.chips() : intent.chips;
      } else if (found.length) {
        state.misses = 0;
        html = `Here's what I found on Mr. Paul's site for you 👇${linksHtml(found, "")}Is that what you were looking for? If not, tell me a bit more and I'll dig deeper. 🔎`;
        chips = ["What do you offer?", "See demos", "Get a quote"];
      } else {
        ({ html, chips } = clarify(text));
      }
    }
    state.lastUserText = text;
    state.lastIntentId = intent ? intent.id : null;
    state.lastFlowIntent = (!state.flow && intent && intent.flow && !answerChips && query !== "__flow") ? intent.flow : null;
    history.push({ role: "assistant", content: plain(html) });
    // feel natural: show typing for at least ~0.7s
    const wait = Math.max(0, 700 + Math.min(html.length, 600) - (performance.now() - started));
    await sleep(wait);
    t.remove();
    addMsg("bot", html);
    setChips(chips, answerChips);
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
    body.innerHTML = ""; history.length = 0; started = false; state.awaitingBrief = false; state.flow = null; state.topic = null; state.misses = 0; greet();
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
