// Turns on live replies. Run from chatbot/worker: node setup-telegram.mjs
// Needs a bot token from @BotFather and a logged-in wrangler.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";

const WORKER = "https://manan-chatbot.flowboard-7k2x.workers.dev";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const token = (await rl.question("Bot token from @BotFather: ")).trim();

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
await tg("setWebhook", { url: `${WORKER}/telegram`, secret_token: secret, allowed_updates: ["message"], drop_pending_updates: true });
wrangler(["secret", "put", "TELEGRAM_WEBHOOK_SECRET"], secret);
wrangler(["secret", "put", "TELEGRAM_CHAT_ID"], String(me.id));
wrangler(["secret", "put", "TELEGRAM_BOT_TOKEN"], token); // last: this switches it on
await tg("sendMessage", { chat_id: me.id, text: "Live replies are on. Visitors' messages will arrive here; swipe left on one to reply." });
console.log("\nDone. Open the site, ask the chatbot something, and check Telegram.");
