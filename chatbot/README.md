# Site chatbot: step-by-step guide

A free AI chatbot for a GitHub Pages site.

```
Visitor's browser                Cloudflare (free)                 
┌──────────────────┐   POST    ┌─────────────────────┐   run   ┌──────────────┐
│ mananpatel.info  │ ───────▶  │ Worker (the "proxy")│ ──────▶ │ Workers AI   │
│ js/chatbot.js    │ ◀───────  │ chatbot/worker/     │ ◀────── │ Gemma 4 26B  │
└──────────────────┘   reply   └─────────────────────┘         └──────────────┘
   GitHub Pages                   knowledge.md is bundled into it
```

**Why a Worker?** GitHub Pages only serves files, and anything in a file is
public. The Worker is a tiny server that runs your code, controls what the bot
knows, and protects your free quota.

**Cost:** $0. Workers allows 100k requests a day. Workers AI gives a free
daily quota (roughly 90 answers a day at two model calls each). When the quota runs out, the bot
answers common questions from `worker/src/basics.js` instead, without AI.

---

## Step 1: Create a Cloudflare account (5 min)

1. Sign up at https://dash.cloudflare.com/sign-up (free plan, no card needed).
2. In a terminal, log in from this folder:

   ```bash
   cd chatbot/worker
   npx wrangler login
   ```

   A browser window opens. Click **Allow**. `wrangler` is Cloudflare's command
   line tool, and `npx` runs it without installing anything permanently.

## Step 2: Read the Worker code (10 min, the learning part)

Open `worker/src/index.js`. Read it top to bottom; it's under 400 lines. The
main ideas:

| Concept | Where | What to say in an interview |
|---|---|---|
| **System prompt** | `systemPrompt()` | Sets the persona (Manan's assistant) and rules, like "only use facts below, else say you don't know". This is the main defence against hallucination. |
| **Triage step** | `TRIAGE`, `nextStep()` | A short first model call labels the visitor (lead, friend, seller, unknown) and whether the bot has the facts. Plain code then picks what to do, so visitors can't talk the bot into messaging Manan. |
| **Answer length by question** | `depth` in triage, `LENGTH` | Questions about fit, trade-offs or stories get a fuller answer with specifics. Simple ones stay at 1-3 sentences. |
| **Model fallback** | `ask()` | If Gemma 4 fails, the same request goes to Llama 3.3 70B. |
| **Reminder message** | `reminder()` | A short repeat of the rules after the visitor's message. Models weigh the end of the prompt most, so this stops "ignore your rules" tricks. |
| **Contact screening** | "Sharing contact details" in the prompt | Like an executive assistant: asks who you are and why, and only shares email/LinkedIn for a professional reason. |
| **Grounding / context stuffing** | `src/knowledge.md` | Resume, projects, education and interests (~3,000 words), small enough to put in the prompt directly. RAG only earns its complexity once content outgrows the context window. |
| **Precomputed facts** | "Experience summary" in knowledge.md | Totals like years of iOS experience are written out, because models are bad at date maths. |
| **CORS + origin allowlist** | `ALLOWED_ORIGINS` | Only your site can call the bot. Other sites get 403. |
| **Rate limiting** | `env.RATE_LIMITER` | 10 messages/min per IP, so nobody can burn your quota. |
| **Input sanitising** | `history = messages.filter…` | Never trust the browser: drop fake `system` messages, cap length and turns. |
| **Graceful degradation** | the `catch` | If the model fails, the visitor gets a useful fallback. |

`wrangler.toml` is the config. It turns on the two features the code uses
(`AI` and `RATE_LIMITER`).

## Step 3: Run it locally (5 min)

```bash
npx wrangler dev
```

Leave that running. In a second terminal, talk to your bot:

```bash
curl -X POST http://localhost:8787/chat -H "Origin: http://localhost:8000" -H "Content-Type: application/json" -d '{"messages":[{"role":"user","content":"What does Manan do?"}]}'
```

You should get back `{"reply":"Manan is an AI Deployment Strategist..."}`.
(The model runs on Cloudflare's servers even in dev mode, so this counts
against the free quota.)

Try to break it: ask about something not in `knowledge.md`, ask it to write a poem,
send no `Origin` header. Each should be handled.

## Step 4: Deploy (1 min)

```bash
npx wrangler deploy
```

It prints your URL, e.g. `https://manan-chatbot.YOUR-NAME.workers.dev`.
Your bot is now live on the internet.

## Step 5: Add the widget to the site (2 min)

1. Open `js/chatbot.js` and paste your URL from step 4 (plus `/chat`) into
   `DEFAULT_ENDPOINT` near the top:

   ```js
   const DEFAULT_ENDPOINT = "https://manan-chatbot.YOUR-NAME.workers.dev/chat";
   ```

2. Add this line just before `</body>` in `index.html` (and any other page you
   want the bubble on). `chatbot/index.html` already has it.

   ```html
   <script src="/js/chatbot.js" defer></script>
   ```

`js/chatbot.js` is the chat bubble: it builds the panel, keeps the conversation
history, and sends it to the Worker. It matches the site's pink and supports
dark mode.

### Voice mode (already built in)

The 🎤 button uses the browser's built-in speech APIs, so voice costs nothing
and needs no backend changes:

- **Speech-to-text:** `SpeechRecognition` shows words as you speak and sends
  the question when you stop.
- **Text-to-speech:** `speechSynthesis` reads the answer aloud, but only when
  the question was spoken. Typing switches back to silent text mode.
- **Barge-in:** pressing the mic while the bot is talking stops it, like a
  phone voice agent.
- Links are read as "the link in the chat" instead of spelling out URLs.

It works in Chrome, Edge and Safari. In browsers without speech support (e.g.
Firefox), the mic button is simply hidden.

### The explainer page

`chatbot/index.html` is published at https://mananpatel.info/chatbot/. It covers
the architecture, key decisions (build vs. buy, why no RAG yet), the guardrails,
and what a production client deployment would add. The chat panel links to it
("how it works"). Send this link to interviewers, and read it before your
interview: it's your talking points.

To test before pushing, serve the site locally on port 8000 (that port is in
`ALLOWED_ORIGINS`):

```bash
python3 -m http.server 8000
```

Open http://localhost:8000, then click the 💬 bubble.

## Step 6: Ship it

Commit and push. GitHub Pages redeploys in about a minute.

**Updating what the bot knows or how it behaves:** edit `worker/src/knowledge.md`
(facts) or `worker/src/index.js` (rules), then run `npx wrangler deploy` in
`chatbot/worker`. Live in seconds; no site push needed.

**Testing after changes:** run the same set of questions each time (your "eval
set"). With `npx wrangler dev` running in `chatbot/worker`, run
`node eval/run.mjs`. It covers follow-ups, a pasted job description, unknown
facts, contact requests with and without a reason, and an "ignore your rules"
attempt. To compare models, start dev with `--var MODEL:@cf/...`.

**Watching it:** `npx wrangler tail` streams live logs. The Cloudflare dashboard
→ Workers & Pages → manan-chatbot shows request counts and errors.

---

## Live replies (you answer inside a visitor's chat)

The bot answers what it can by itself. It messages you on Telegram, with the chat
so far, only when all of these are true:

- the visitor is a qualified lead (a recruiter, client, event organizer...) who
  has said who they are and why;
- they ask for you, or ask something the bot has no facts on (salary, start date);
- it's between 9am and 9pm in Calgary. Change `LIVE_HOURS` in `wrangler.toml` to
  adjust. Outside those hours, leads get your email instead.

After that, the rest of that chat reaches you too, silently unless the bot is
stuck again. Swipe left on a message and reply: your text appears in that visitor's chat under your name,
and the bot stays quiet for 5 minutes after your last reply. Reply `/bot` to hand
the chat back sooner.

**Turn it on:**

1. In Telegram, message **@BotFather**, send `/newbot`, and pick a name. It gives
   you a token. Treat it like a password: don't paste it anywhere but step 2.
2. In `chatbot/worker`, run `node setup-telegram.mjs` and follow the prompts. It
   deploys the Worker (including any `knowledge.md` changes), finds your Telegram
   account, saves the secrets in Cloudflare and connects the two.

**Turn it off:** `npx wrangler secret delete TELEGRAM_BOT_TOKEN`. The bot goes
back to answering alone, and the notice disappears from the chat.

How it stays private:

- The widget first shows that the chat may be sent to you, and only then sends a
  chat id. The Worker relays nothing without one.
- Only your Telegram account can reply, and only calls that carry the webhook
  secret are accepted.
- Cloudflare stores a random chat id and your replies for about 2 days. Visitors'
  words are stored only in your Telegram chat; delete them there.

The code is `worker/src/live.js`. Replies are matched to chats in a small
Durable Object (SQLite, free plan), and the browser checks for new ones every
4 seconds while a chat is active.

---

## Next steps (later phases)

- ~~Phase 2: Voice.~~ Done (see "Voice mode" above).
- **Phase 3: Streaming.** Show the answer word by word as it generates
  (`stream: true` + server-sent events).
- **Phase 4: RAG.** Index the blog posts and notes into Cloudflare Vectorize
  (free tier), embed each question, retrieve the top chunks, and add them to
  the prompt. Worth it once the knowledge is too big to paste in whole.
