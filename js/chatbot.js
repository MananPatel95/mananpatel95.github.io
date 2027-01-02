// Site chatbot widget: a floating button that opens a chat panel.
// Add to any page with:
//   <script src="/js/chatbot.js" defer></script>
// It talks to the Cloudflare Worker in /chatbot/worker. A page can point at a
// different Worker (e.g. a local one) with data-endpoint="...".

(function () {
  // Paste your Worker URL here after `npx wrangler deploy` (ends in /chat).
  const DEFAULT_ENDPOINT = "https://manan-chatbot.flowboard-7k2x.workers.dev/chat";

  const script = document.currentScript;
  const ENDPOINT = (script && script.dataset.endpoint) || DEFAULT_ENDPOINT;
  if (!ENDPOINT) return console.warn("chatbot.js: set DEFAULT_ENDPOINT after deploying the Worker");

  const SUGGESTIONS = [
    "What does Manan do today?",
    "Tell me about his voice and chat agent work",
    "What projects has he built?",
    "Is he a fit for my role?",
  ];
  const GREETING =
    "Hi! I'm Manan's assistant. Ask me anything about his experience, projects, education or interests.";

  // Colours, borders and radii mirror the homepage (index.html): flat black on
  // white, 1px rules, monospace for secondary text.
  const css = `
    #mp-chat-btn,#mp-chat{--mp-bg:#fff;--mp-text:#111827;--mp-muted:#6B7280;--mp-edge:#000;--mp-rule:#000;--mp-soft:#E5E7EB;--mp-hover:#F9FAFB;--mp-fill:#111;--mp-on-fill:#fff;box-sizing:border-box;font-family:Inter,sans-serif;color:var(--mp-text);background:var(--mp-bg);border:1px solid var(--mp-edge)}
    .dark #mp-chat-btn,.dark #mp-chat{--mp-bg:#121212;--mp-text:#E5E7EB;--mp-muted:#9CA3AF;--mp-edge:#9CA3AF;--mp-rule:#374151;--mp-soft:#374151;--mp-hover:#1F2937;--mp-fill:#E5E7EB;--mp-on-fill:#111}
    #mp-chat-btn{position:fixed;right:20px;bottom:20px;z-index:60;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-radius:.75rem;font-size:14px;font-weight:600;line-height:1;cursor:pointer;transition:background-color .15s}
    #mp-chat-btn:hover{background:var(--mp-hover)}
    #mp-chat-btn[hidden]{display:none}
    #mp-chat{position:fixed;right:20px;bottom:20px;z-index:9999;width:min(380px,calc(100vw - 32px));height:min(540px,calc(100vh - 40px));display:none;flex-direction:column;overflow:hidden;border-radius:.75rem;font-size:14px;line-height:1.5}
    #mp-chat.open{display:flex}
    #mp-chat *{box-sizing:border-box}
    #mp-chat svg,#mp-chat-btn svg{display:block;width:18px;height:18px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
    #mp-chat header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 12px 12px 16px;border-bottom:1px solid var(--mp-rule)}
    #mp-chat .mp-title{font-size:15px;font-weight:700;letter-spacing:.01em;text-transform:uppercase}
    #mp-chat .mp-note{padding:10px 16px 0;color:var(--mp-muted);font-family:'SF Mono',Monaco,'Cascadia Code','Roboto Mono',Consolas,'Courier New',monospace;font-size:12px}
    #mp-chat a{color:inherit;text-decoration:underline;text-underline-offset:2px}
    #mp-chat button{font-family:inherit;cursor:pointer;transition:background-color .15s}
    #mp-chat .mp-icon{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:40px;height:40px;padding:0;border:1px solid var(--mp-soft);border-radius:.75rem;background:none;color:inherit}
    #mp-chat .mp-icon[hidden]{display:none}
    #mp-chat .mp-icon:hover{background:var(--mp-hover)}
    #mp-log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:14px 16px;display:flex;flex-direction:column;gap:14px}
    .mp-msg{white-space:pre-wrap;overflow-wrap:anywhere}
    .mp-bot{align-self:stretch}
    .mp-user{align-self:flex-end;max-width:85%;padding:8px 12px;border-radius:.75rem;background:var(--mp-fill);color:var(--mp-on-fill)}
    .mp-who{display:block;font-size:12px;font-weight:700}
    .mp-manan{border-left:2px solid var(--mp-edge);padding-left:10px}
    .mp-typing{color:var(--mp-muted);animation:mp-fade 1.4s ease-in-out infinite}
    #mp-sugg{display:flex;flex-direction:column;gap:8px;padding:0 16px 14px}
    #mp-sugg:empty{display:none}
    #mp-sugg button{display:flex;justify-content:space-between;gap:12px;width:100%;padding:10px 12px;border:1px solid var(--mp-soft);border-radius:.75rem;background:none;color:inherit;font-size:13px;font-weight:600;line-height:1.4;text-align:left}
    #mp-sugg button::after{content:"→" / "";font-weight:400}
    #mp-sugg button:hover{background:var(--mp-hover)}
    #mp-form{display:flex;gap:8px;margin:0;padding:12px;border-top:1px solid var(--mp-rule)}
    #mp-input{flex:1;min-width:0;height:40px;margin:0;border:1px solid var(--mp-soft);border-radius:.75rem;padding:0 12px;font:inherit;background:transparent;color:inherit;box-shadow:none}
    #mp-input::placeholder{color:var(--mp-muted);opacity:1}
    #mp-input:focus{outline:0;border-color:var(--mp-edge);box-shadow:none}
    #mp-chat button:focus-visible,#mp-chat a:focus-visible,#mp-chat-btn:focus-visible{outline:2px solid var(--mp-text);outline-offset:2px}
    #mp-chat #mp-send,#mp-chat #mp-mic.listening{background:var(--mp-fill);color:var(--mp-on-fill);border-color:var(--mp-fill)}
    #mp-chat #mp-send:disabled{opacity:.4;cursor:default}
    #mp-chat #mp-mic.listening{animation:mp-fade 1.4s ease-in-out infinite}
    @keyframes mp-fade{50%{opacity:.45}}
    @media (max-width:520px){
      #mp-chat-btn{right:16px;bottom:16px}
      #mp-chat-btn .mp-long{display:none}
      #mp-chat{right:8px;left:8px;bottom:8px;width:auto;height:min(560px,calc(100vh - 16px));height:min(560px,calc(100dvh - 16px))}
      #mp-input{font-size:16px} /* below 16px, iOS zooms the page on focus */
    }
    @media (prefers-reduced-motion:reduce){#mp-chat *,#mp-chat-btn{animation:none!important;transition:none!important}}
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const icon = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;

  const btn = document.createElement("button");
  btn.id = "mp-chat-btn";
  btn.type = "button";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = `${icon('<path d="M20 4H4v12h4v4l5-4h7z"/>')}<span>Ask<span class="mp-long"> about Manan</span></span>`;
  btn.setAttribute("aria-label", "Ask about Manan");

  const panel = document.createElement("div");
  panel.id = "mp-chat";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Ask about Manan");
  panel.innerHTML = `
    <header><div class="mp-title">Ask about Manan</div>
      <button type="button" class="mp-icon" id="mp-close" aria-label="Close chat">${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button></header>
    <div class="mp-note"><span id="mp-live" hidden>If you need Manan himself, this chat may be sent to him so he can reply here. </span>AI answers can be wrong · <a href="/chatbot/">how it works</a></div>
    <div id="mp-log" aria-live="polite"></div>
    <div id="mp-sugg"></div>
    <form id="mp-form"><input id="mp-input" autocomplete="off" maxlength="6000" placeholder="Type a question…" aria-label="Message">
      <button type="button" class="mp-icon" id="mp-mic" aria-label="Ask by voice" title="Ask by voice" hidden>${icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>')}</button>
      <button type="submit" class="mp-icon" id="mp-send" aria-label="Send" title="Send">${icon('<path d="M12 19V5M6 11l6-6 6 6"/>')}</button></form>`;

  document.body.append(btn, panel);

  const log = panel.querySelector("#mp-log");
  const sugg = panel.querySelector("#mp-sugg");
  const form = panel.querySelector("#mp-form");
  const input = panel.querySelector("#mp-input");
  const send = panel.querySelector("#mp-send");
  const history = []; // [{role, content}] sent to the Worker each turn; role is user, assistant or manan

  // Render text safely, turning bare URLs into links.
  function addMessage(role, text) {
    const div = document.createElement("div");
    div.className = "mp-msg " + (role === "user" ? "mp-user" : "mp-bot");
    if (role === "manan") {
      div.classList.add("mp-manan");
      const who = document.createElement("span");
      who.className = "mp-who";
      who.textContent = "Manan";
      div.appendChild(who);
    }
    text.split(/(https?:\/\/[^\s)]+)/g).forEach((part, i) => {
      if (i % 2) {
        const a = document.createElement("a");
        a.href = part.replace(/[.,]$/, "");
        a.textContent = part;
        a.target = "_blank";
        a.rel = "noopener";
        div.appendChild(a);
      } else div.appendChild(document.createTextNode(part));
    });
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  // --- Live replies -----------------------------------------------------
  // When the Worker has them switched on, the bot can send the chat to Manan
  // and he can answer in it. The chat id is sent only once the notice above the messages is showing,
  // and the Worker relays nothing without it. sessionStorage keeps the chat
  // through a page change, since a person takes longer to answer than a bot.
  const STORE = "mp-chat";
  const btnLabel = btn.querySelector("span");
  const btnText = btnLabel.innerHTML;
  let live = false;
  let chat = null; // {id, after}: after = last reply shown
  let lastActive = 0;
  let pollTimer = null;

  function save() {
    if (!chat) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ chat, history, lastActive }));
    } catch {} // private mode: the chat just won't survive a page change
  }

  async function checkLive() {
    try {
      const res = await fetch(new URL("/live", ENDPOINT));
      live = res.ok && (await res.json()).live === true;
    } catch {
      live = false;
    }
    panel.querySelector("#mp-live").hidden = !live;
  }

  function schedulePoll() {
    clearTimeout(pollTimer);
    const quiet = Date.now() - lastActive;
    if (!live || !chat || quiet > 30 * 60000) return; // give up after 30 quiet minutes
    pollTimer = setTimeout(poll, quiet < 5 * 60000 ? 4000 : 15000);
  }

  async function poll() {
    if (document.hidden) return; // visibilitychange starts it again
    try {
      const url = new URL("/live/replies", ENDPOINT);
      url.search = new URLSearchParams({ chat: chat.id, after: chat.after });
      const res = await fetch(url);
      const { replies = [] } = res.ok ? await res.json() : {};
      replies.forEach(({ id, text }) => {
        if (id <= chat.after) return;
        chat.after = id;
        lastActive = Date.now();
        addMessage("manan", text);
        history.push({ role: "manan", content: text });
        if (!panel.classList.contains("open")) {
          btnLabel.textContent = "Manan replied";
          btn.setAttribute("aria-label", "Manan replied. Open chat");
        }
      });
      if (replies.length) save();
    } catch {} // offline for a moment: try again next time
    schedulePoll();
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && chat) poll();
  });

  // Pick up a chat started on the previous page.
  (async () => {
    let saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(STORE));
    } catch {}
    if (!saved || !saved.chat) return;
    await checkLive();
    if (!live || log.children.length) return;
    ({ chat, lastActive } = saved);
    addMessage("bot", GREETING);
    saved.history.forEach((m) => {
      history.push(m);
      addMessage(m.role === "assistant" ? "bot" : m.role, m.content);
    });
    poll();
  })();

  // --- Voice mode -------------------------------------------------------
  // Uses the browser's built-in speech APIs, so it's free and needs no
  // backend changes: speech-to-text in, text-to-speech out. Supported in
  // Chrome, Edge and Safari; the mic button stays hidden elsewhere.
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = panel.querySelector("#mp-mic");
  let recognizer = null;
  let speakNextReply = false; // replies are read aloud only for voice questions

  function speak(text) {
    if (!window.speechSynthesis) return;
    // Links don't make sense out loud; they're still clickable in the chat.
    const spoken = text.replace(/https?:\/\/[^\s)]+/g, "the link in the chat");
    try {
      const u = new SpeechSynthesisUtterance(spoken);
      u.rate = 1.05;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (err) {
      console.warn("chatbot.js: couldn't read reply aloud", err); // text reply is already shown
    }
  }

  function stopListening() {
    if (recognizer) recognizer.abort();
    recognizer = null;
    mic.classList.remove("listening");
    mic.setAttribute("aria-label", "Ask by voice");
  }

  function startListening() {
    // "Barge-in": talking over the bot stops it, like a real voice agent.
    if (window.speechSynthesis) speechSynthesis.cancel();
    recognizer = new Recognition();
    recognizer.lang = "en-US";
    recognizer.interimResults = true; // show words as they're heard
    recognizer.onresult = (e) => {
      const transcript = Array.from(e.results, (r) => r[0].transcript).join("");
      input.value = transcript;
      if (e.results[e.results.length - 1].isFinal) {
        stopListening();
        speakNextReply = true;
        ask(transcript);
      }
    };
    recognizer.onerror = (e) => {
      stopListening();
      if (e.error === "not-allowed") addMessage("bot", "Microphone access was blocked. You can still type!");
    };
    recognizer.onend = stopListening;
    recognizer.start();
    mic.classList.add("listening");
    mic.setAttribute("aria-label", "Stop listening");
    input.placeholder = "Listening…";
  }

  if (Recognition) {
    mic.hidden = false;
    mic.onclick = () => (recognizer ? stopListening() : startListening());
  }
  input.addEventListener("input", () => {
    speakNextReply = false; // typing means text mode
    if (window.speechSynthesis) speechSynthesis.cancel();
  });

  async function ask(text) {
    text = text.trim();
    if (!text) return;
    input.placeholder = "Type a question…";
    sugg.innerHTML = "";
    addMessage("user", text);
    const turn = { role: "user", content: text };
    history.push(turn);
    if (live) {
      chat = chat || { id: crypto.randomUUID(), after: 0 };
      lastActive = Date.now();
    }
    input.value = "";
    send.disabled = true;
    const typing = addMessage("bot", "Thinking…");
    typing.classList.add("mp-typing");

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, chat: chat ? chat.id : undefined }),
      });
      const data = await res.json();
      typing.remove();
      if (data.reply) {
        addMessage("bot", data.reply);
        history.push({ role: "assistant", content: data.reply });
        if (speakNextReply) speak(data.reply);
      } else if (data.waiting) {
        // Manan is in the chat; his answer arrives through poll().
      } else {
        history.splice(history.indexOf(turn), 1); // let the visitor retry the same question
        addMessage("bot", data.error || "Something went wrong.");
      }
    } catch {
      typing.remove();
      history.splice(history.indexOf(turn), 1);
      addMessage("bot", "Couldn't reach the assistant. Check your connection and try again.");
    } finally {
      send.disabled = false;
      input.focus();
      save();
      schedulePoll();
    }
  }

  function toggle(open) {
    panel.classList.toggle("open", open);
    btn.hidden = open;
    if (!open) {
      btn.focus();
      stopListening();
      if (window.speechSynthesis) speechSynthesis.cancel();
    }
    if (open) {
      btnLabel.innerHTML = btnText;
      btn.setAttribute("aria-label", "Ask about Manan");
      if (!live) checkLive();
      if (!log.children.length) {
        addMessage("bot", GREETING);
        SUGGESTIONS.forEach((q) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = q;
          b.onclick = () => ask(q);
          sugg.appendChild(b);
        });
      }
      input.focus();
    }
  }

  btn.onclick = () => toggle(true);
  panel.querySelector("#mp-close").onclick = () => toggle(false);
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggle(false);
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    ask(input.value);
  };
})();
