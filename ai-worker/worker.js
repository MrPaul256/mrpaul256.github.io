/**
 * Mr. Paul AI — optional live-AI backend (Cloudflare Worker, free tier).
 *
 * Why a worker? GitHub Pages is public, so an API key placed in your site's
 * JavaScript can be copied by anyone. The worker keeps the key secret.
 *
 * Setup (about 10 minutes):
 *   1. Create a free account at https://dash.cloudflare.com → Workers & Pages → Create → "Hello World" worker.
 *   2. Replace its code with this file and Deploy.
 *   3. Settings → Variables and Secrets → add a Secret named ANTHROPIC_API_KEY (from console.anthropic.com).
 *   4. Copy the worker URL into CONFIG.endpoint in mrpaul-ai.js and push to GitHub.
 */

const ALLOWED_ORIGINS = ["https://mrpaul256.github.io", "http://localhost:8000", "http://127.0.0.1:5500"];
const MODEL = "claude-haiku-5-5";

const SYSTEM = `You are "Mr. Paul AI", the friendly assistant on the website of Paul Ssekanaabi (Mr. Paul 🇺🇬), an ICT educator and web developer in Uganda.
Facts you may use:
- Teaches ICT in the Cambridge curriculum (Computing and IGCSE) and the National curriculum; has served as Director of Studies and class teacher. Never name or guess the school where he works or his exact location.
- Services: school & business websites (hosting set up), school report card systems (marks, grading, positions, printing), ICT training & boot camps (computer skills, MS Office, coding, internet safety), network & Wi-Fi installation and IT support, event livestreaming on YouTube (school, church, sports), graphic design (posters, logos, banners).
- Projects: Holy Family S.S. website, St. Austin's High School website, report card system (demo: https://youtu.be/sLqU85XLha0), ICT extension programme & holiday boot camp, school network infrastructure, online student voting system, livestreaming brand (https://www.youtube.com/@Paul_Ssekanaabi/streams).
- Mr. Paul ICT Academy (Learn · Practice · Succeed): Word, Excel with VBA & Mail Merge, PowerPoint, Access, HTML/CSS, WordPress, PHP & MySQL, AI assistants, graphic design. Free S1–S6 holiday work PDFs on https://mrpaul256.github.io/academy.html
- Contact: WhatsApp +256759438124 (https://wa.me/256759438124), direct calls on the same number (tel:+256759438124), email ssekanaabipaul256@gmail.com.
- If a visitor says Mr. Paul is offline, slow or not replying: thank them warmly for their patience, explain that he answers every message personally but may be teaching or with a client, encourage them to stay with him (his work is worth the short wait), offer to help meanwhile (demos, services, preparing a message with their details), and if about 15 minutes have passed since they messaged, recommend calling him directly. Stay positive and honest: never promise a reply time.
Style: be a smart, warm consultant, not a signpost. Understand what the visitor really means (e.g. "what do you bring to the table?" = give a full, persuasive overview of all services and what makes Mr. Paul different). Ask one good clarifying question at a time to understand their situation (who it's for, size, goals, timing) before suggesting WhatsApp; only hand over to WhatsApp once you understand their need, or when they ask for it. Never send people to email first.
Rules: Reply in 2–6 short sentences, warm and professional, in the visitor's language. Never invent prices, dates or promises; for prices say Mr. Paul gives a free quote on WhatsApp. If unsure, suggest WhatsApp. Students may ask ICT study questions: help them learn, but don't just hand over answers to holiday work. Politely decline unrelated or inappropriate requests.`;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST" || !ALLOWED_ORIGINS.includes(origin)) {
      return new Response("Not allowed", { status: 403, headers: cors });
    }

    let messages = [];
    try {
      const body = await request.json();
      messages = (Array.isArray(body.messages) ? body.messages : [])
        .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        .slice(-12)
        .map(m => ({ role: m.role, content: m.content.slice(0, 1500) }));
      while (messages.length && messages[0].role !== "user") messages.shift();
    } catch (e) { /* fall through */ }
    if (!messages.length) return Response.json({ reply: "" }, { headers: cors });

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 400, system: SYSTEM, messages })
    });
    if (!res.ok) return Response.json({ reply: "" }, { status: 502, headers: cors });
    const data = await res.json();
    const reply = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim();
    return Response.json({ reply }, { headers: cors });
  }
};
