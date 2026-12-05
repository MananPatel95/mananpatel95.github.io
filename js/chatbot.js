// Site chatbot widget: a floating bubble that opens a chat panel.
// Add to any page with:
//   <script src="/js/chatbot.js" defer></script>
// It talks to the Cloudflare Worker in /chatbot/worker. A page can point at a
// different Worker (e.g. a local one) with data-endpoint="...".

(function () {
  // Paste your Worker URL here after `npx wrangler deploy` (ends in /chat).
  const DEFAULT_ENDPOINT = "https://manan-chatbot.manan-patel-962.workers.dev/chat";

  const script = document.currentScript;
  const ENDPOINT = (script && script.dataset.endpoint) || DEFAULT_ENDPOINT;
  if (!ENDPOINT) return console.warn("chatbot.js: set DEFAULT_ENDPOINT after deploying the Worker");

  const SUGGESTIONS = [
    "What does Manan do today?",
    "Tell me about his voice and chat agent work",
    "What projects has he built?",
  ];
  const GREETING =
    "Hi! I'm Manan's assistant. Ask me anything about his experience, projects, education or interests.";

  const css = `
    #mp-chat-btn{position:fixed;right:20px;bottom:20px;z-index:9999;width:56px;height:56px;border-radius:9999px;border:0;background:#E83D99;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.2);transition:transform .15s}
    #mp-chat-btn:hover{transform:scale(1.06)}
    #mp-chat{position:fixed;right:20px;bottom:88px;z-index:9999;width:min(380px,calc(100vw - 32px));height:min(540px,calc(100vh - 120px));display:none;flex-direction:column;overflow:hidden;border-radius:.75rem;border:1px solid #E5E7EB;background:#fff;color:#111827;font-family:Inter,sans-serif;font-size:14px;box-shadow:0 12px 40px rgba(0,0,0,.18)}
    #mp-chat.open{display:flex}
    #mp-chat header{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #E5E7EB;font-weight:600}
    #mp-chat header small{display:block;font-weight:400;color:#6B7280;font-size:12px}
    #mp-chat header button{border:0;background:none;color:inherit;font-size:20px;cursor:pointer}
    #mp-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
    .mp-msg{max-width:85%;padding:9px 12px;border-radius:.75rem;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
    .mp-msg a{color:inherit;text-decoration:underline}
    .mp-bot{align-self:flex-start;background:#F3F4F6}
    .mp-user{align-self:flex-end;background:#E83D99;color:#fff}
    .mp-typing{color:#6B7280;font-style:italic}
    #mp-sugg{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}
    #mp-sugg button{border:1px solid #E5E7EB;background:none;color:inherit;border-radius:9999px;padding:5px 10px;font-size:12px;cursor:pointer}
    #mp-sugg button:hover{border-color:#E83D99}
    #mp-form{display:flex;gap:8px;padding:10px;border-top:1px solid #E5E7EB}
    #mp-input{flex:1;min-width:0;border:1px solid #E5E7EB;border-radius:.5rem;padding:9px 10px;font:inherit;background:transparent;color:inherit}
    #mp-input:focus{outline:2px solid #E83D99;outline-offset:-1px;border-color:transparent}
    #mp-form button{border:0;border-radius:.5rem;background:#E83D99;color:#fff;padding:0 14px;font-weight:600;cursor:pointer}
    #mp-form button:disabled{opacity:.5;cursor:default}
    #mp-form #mp-mic{background:none;color:inherit;border:1px solid #E5E7EB;padding:0 10px;font-size:16px}
    #mp-form #mp-mic.listening{background:#E83D99;color:#fff;border-color:#E83D99;animation:mp-pulse 1.2s infinite}
    @keyframes mp-pulse{50%{box-shadow:0 0 0 6px rgba(232,61,153,.25)}}
    .dark #mp-form #mp-mic{border-color:#374151}
    .dark #mp-chat{background:#1F2937;color:#E5E7EB;border-color:#374151}
    .dark #mp-chat header,.dark #mp-form{border-color:#374151}
    .dark #mp-chat header small{color:#9CA3AF}
    .dark .mp-bot{background:#374151}
    .dark #mp-sugg button,.dark #mp-input{border-color:#374151}
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.id = "mp-chat-btn";
  btn.setAttribute("aria-label", "Chat with Manan's assistant");
  btn.textContent = "💬";

  const panel = document.createElement("div");
  panel.id = "mp-chat";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat");
  panel.innerHTML = `
    <header><div>Ask about Manan<small>AI assistant · answers can be wrong · <a href="/chatbot/" style="color:inherit">how it works</a></small></div>
      <button type="button" aria-label="Close chat">×</button></header>
    <div id="mp-log" aria-live="polite"></div>
    <div id="mp-sugg"></div>
    <form id="mp-form"><input id="mp-input" autocomplete="off" maxlength="1000" placeholder="Type a question…" aria-label="Message">
      <button type="button" id="mp-mic" aria-label="Ask by voice" title="Ask by voice" hidden>🎤</button>
      <button type="submit">Send</button></form>`;

  document.body.append(btn, panel);

  const log = panel.querySelector("#mp-log");
  const sugg = panel.querySelector("#mp-sugg");
  const form = panel.querySelector("#mp-form");
  const input = panel.querySelector("#mp-input");
  const send = form.querySelector("button");
  const history = []; // [{role, content}] sent to the Worker each turn

  // Render text safely, turning bare URLs into links.
  function addMessage(role, text) {
    const div = document.createElement("div");
    div.className = "mp-msg " + (role === "user" ? "mp-user" : "mp-bot");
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
    history.push({ role: "user", content: text });
    input.value = "";
    send.disabled = true;
    const typing = addMessage("bot", "Thinking…");
    typing.classList.add("mp-typing");

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json();
      typing.remove();
      if (data.reply) {
        addMessage("bot", data.reply);
        history.push({ role: "assistant", content: data.reply });
        if (speakNextReply) speak(data.reply);
      } else {
        history.pop(); // let the visitor retry the same question
        addMessage("bot", data.error || "Something went wrong.");
      }
    } catch {
      typing.remove();
      history.pop();
      addMessage("bot", "Couldn't reach the assistant. Check your connection and try again.");
    } finally {
      send.disabled = false;
      input.focus();
    }
  }

  function toggle(open) {
    panel.classList.toggle("open", open);
    if (!open) {
      stopListening();
      if (window.speechSynthesis) speechSynthesis.cancel();
    }
    if (open) {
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

  btn.onclick = () => toggle(!panel.classList.contains("open"));
  panel.querySelector("header button").onclick = () => toggle(false);
  form.onsubmit = (e) => {
    e.preventDefault();
    ask(input.value);
  };
})();
