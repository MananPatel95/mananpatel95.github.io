// Turns on live replies. Run from chatbot/worker: node setup-telegram.mjs
// Needs a bot token from @BotFather and a logged-in wrangler.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { lookup } from "node:dns/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const WORKER = "https://manan-chatbot.flowboard-7k2x.workers.dev";

// The token is a password, so nothing typed or pasted is shown while it's asked.
let hidden = false;
const output = new Writable({
  write(chunk, _enc, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });
process.stdout.write("Bot token from @BotFather (stays hidden; paste it and press Enter): ");
hidden = true;
const token = (await rl.question("")).trim();
hidden = false;
console.log();

async function tg(method, body = {}) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description}`);
  return data.result;
}

function wrangler(args, input) {
  const res = spawnSync("npx", ["wrangler", ...args], {
    input,
    stdio: [input === undefined ? "inherit" : "pipe", "inherit", "inherit"],
  });
  if (res.status !== 0) throw new Error(`wrangler ${args[0]} failed`);
}

// Telegram sometimes can't look up workers.dev names. Given an IP address it
// skips the lookup, so try the normal way first and then pass the address.
async function setWebhook(secret) {
  const hook = { url: `${WORKER}/telegram`, secret_token: secret, allowed_updates: ["message"], drop_pending_updates: true };
  try {
    return await tg("setWebhook", hook);
  } catch (err) {
    if (!/resolve host/i.test(err.message)) throw err;
  }
  const addresses = await lookup(new URL(WORKER).hostname, { all: true, family: 4 });
  console.log("\nTelegram couldn't look up the Worker's address, so passing it along…");
  let last;
  for (const { address } of addresses) {
    try {
      return await tg("setWebhook", { ...hook, ip_address: address });
    } catch (err) {
      last = err;
    }
  }
  throw last;
}

// Ask the Worker the way the website does.
async function site(path, body) {
  const res = await fetch(WORKER + path, {
    method: body ? "POST" : "GET",
    headers: { Origin: "https://mananpatel.info", "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  return res.json();
}

const bot = await tg("getMe");
await tg("deleteWebhook"); // getUpdates doesn't work while a webhook is set

// A code, so a stranger who finds the bot first can't be mistaken for you.
const code = randomBytes(3).toString("hex");
console.log(`\nOn your phone, open https://t.me/${bot.username} and send it this: ${code}\nWaiting…`);
let me, offset;
while (!me) {
  for (const u of await tg("getUpdates", { timeout: 30, offset })) {
    offset = u.update_id + 1;
    if (u.message?.chat.type === "private" && u.message.text?.trim() === code) me = u.message.from;
  }
}
const answer = await rl.question(`\nFound ${me.first_name}. Deploy the Worker and turn on live replies? (y/n) `);
rl.close();
if (answer.trim().toLowerCase() !== "y") process.exit(0);

const secret = randomBytes(32).toString("hex");
wrangler(["deploy"]);
const { reply } = await site("/chat", { messages: [{ role: "user", content: "What does Manan do today?" }] });
console.log(reply ? "\nThe public chatbot still answers." : "\nWARNING: the public chatbot didn't answer. Tell Claude.");
await setWebhook(secret);
wrangler(["secret", "put", "TELEGRAM_WEBHOOK_SECRET"], secret);
wrangler(["secret", "put", "TELEGRAM_CHAT_ID"], String(me.id));
wrangler(["secret", "put", "TELEGRAM_BOT_TOKEN"], token); // last: this switches it on
await tg("sendMessage", { chat_id: me.id, text: "Live replies are on. When a lead needs you, the chat will arrive here; swipe left on it to reply." });
// New secrets take a few seconds to reach the Worker.
let live = false;
for (let i = 0; i < 10 && !live; i++) {
  await new Promise((r) => setTimeout(r, 2000));
  live = (await site("/live").catch(() => ({}))).live === true;
}
console.log(live ? "\nDone. Live replies are on." : "\nWARNING: the secrets are saved, but the Worker doesn't report live replies as on yet. Tell Claude.");
