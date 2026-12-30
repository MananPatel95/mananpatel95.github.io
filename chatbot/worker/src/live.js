// Live replies: lets Manan answer inside a visitor's chat, from Telegram.
//
//   visitor's message --> Worker --> Telegram message on Manan's phone
//   Manan replies to it --> Telegram calls POST /telegram --> LiveInbox
//   visitor's browser polls GET /live/replies --> sees Manan's reply
//
// It stays off until the three TELEGRAM_* secrets exist (see README, "Live
// replies"). While it's off nothing is relayed and the widget shows no notice.
//
// What is stored here: a random chat id per conversation, which Telegram
// message belongs to which chat, and Manan's own replies. Visitors' words go to
// Telegram only. Everything here is deleted after KEEP_MS.
import { DurableObject } from "cloudflare:workers";

const KEEP_MS = 2 * 24 * 60 * 60 * 1000; // forget a chat 2 days after its last message
const HUMAN_MS = 5 * 60 * 1000; // the bot stays quiet this long after Manan writes
const AWAY_MS = 45 * 1000; // no poll for this long: the visitor probably left

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const isChatId = (id) => typeof id === "string" && UUID.test(id);

export const liveEnabled = (env) =>
  Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID && env.TELEGRAM_WEBHOOK_SECRET);

// One inbox for the whole site: plenty for a personal site, and it keeps the
// "which chat is this a reply to?" lookup in one place.
export const inbox = (env) => env.LIVE_INBOX.get(env.LIVE_INBOX.idFromName("inbox"));

// A short, stable name so Manan can tell visitors apart.
const label = (chat) => `Visitor ${chat.slice(0, 4).toUpperCase()}`;

async function telegram(env, text, replyTo) {
  const base = env.TELEGRAM_API || "https://api.telegram.org"; // overridden in tests
  const res = await fetch(`${base}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // No parse_mode: visitors' text must never be read as formatting.
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text: text.slice(0, 4000),
      link_preview_options: { is_disabled: true },
      ...(replyTo && { reply_parameters: { message_id: replyTo, allow_sending_without_reply: true } }),
    }),
  });
  if (!res.ok) throw new Error(`Telegram sendMessage failed: ${res.status}`);
  return (await res.json()).result.message_id;
}

// Send one visitor turn to Manan. Returns false if it didn't get through.
export async function notify(env, chat, question, botReply) {
  const answer = botReply ? `\n\nBot: ${botReply}` : "";
  try {
    const id = await telegram(env, `${label(chat)}: ${question}${answer}`);
    await inbox(env).link(id, chat);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

function sameSecret(a, b) {
  const enc = new TextEncoder();
  const [x, y] = [enc.encode(a), enc.encode(b)];
  return x.byteLength === y.byteLength && crypto.subtle.timingSafeEqual(x, y);
}

// Telegram calls this for every message sent to the bot. Two checks: the
// secret proves it's Telegram calling, the ids prove it's Manan writing.
export async function telegramWebhook(request, env) {
  const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token") || "";
  if (!liveEnabled(env) || !sameSecret(secret, env.TELEGRAM_WEBHOOK_SECRET)) {
    return new Response("Forbidden", { status: 403 });
  }
  const ok = new Response("ok"); // anything else makes Telegram retry
  const { message: msg } = await request.json().catch(() => ({}));
  const owner = String(env.TELEGRAM_CHAT_ID);
  if (!msg || String(msg.chat?.id) !== owner || String(msg.from?.id) !== owner) return ok;

  const say = (text) => telegram(env, text, msg.message_id).catch((err) => console.error(err));
  if (!msg.reply_to_message) {
    await say("Swipe left on a visitor's message to reply to it. Send /bot as the reply to hand the chat back to the bot.");
  } else if (!msg.text) {
    await say("Not sent: only text reaches the visitor.");
  } else {
    const result = await inbox(env).reply(msg.reply_to_message.message_id, msg.message_id, msg.text.trim());
    if (result === "unknown") await say("Not sent: that isn't a visitor's message, or the chat is over 2 days old.");
    if (result === "bot") await say("OK, the bot answers this visitor again.");
    if (result === "away") await say("Saved, but the visitor seems to have left. They'll only see it if that tab is still open.");
  }
  return ok;
}

export class LiveInbox extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS chats (id TEXT PRIMARY KEY, active INTEGER, seen INTEGER, human_until INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS links (tg_id INTEGER PRIMARY KEY, chat TEXT);
      CREATE TABLE IF NOT EXISTS replies (tg_id INTEGER PRIMARY KEY, chat TEXT, text TEXT);
    `);
  }

  // Remember which chat a Telegram message is about.
  async link(tgId, chat) {
    const now = Date.now();
    this.sql.exec(
      "INSERT INTO chats (id, active, seen) VALUES (?1, ?2, ?2) ON CONFLICT(id) DO UPDATE SET active = ?2, seen = ?2",
      chat,
      now
    );
    this.sql.exec("INSERT OR REPLACE INTO links VALUES (?, ?)", tgId, chat);
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(now + KEEP_MS);
  }

  // Manan answered Telegram message `toId`.
  reply(toId, tgId, text) {
    // Replying to his own earlier reply works too.
    const [chat] = this.sql
      .exec(
        `SELECT c.* FROM chats c WHERE c.id = COALESCE(
           (SELECT chat FROM links WHERE tg_id = ?1), (SELECT chat FROM replies WHERE tg_id = ?1))`,
        toId
      )
      .toArray();
    if (!chat) return "unknown";
    const now = Date.now();
    if (text === "/bot") {
      this.sql.exec("UPDATE chats SET human_until = 0 WHERE id = ?", chat.id);
      return "bot";
    }
    // OR IGNORE: Telegram may deliver the same message twice.
    this.sql.exec("INSERT OR IGNORE INTO replies VALUES (?, ?, ?)", tgId, chat.id, text);
    this.sql.exec("UPDATE chats SET active = ?, human_until = ? WHERE id = ?", now, now + HUMAN_MS, chat.id);
    return now - chat.seen > AWAY_MS ? "away" : "sent";
  }

  // Is Manan in this chat right now?
  humanActive(chat) {
    return this.sql.exec("SELECT 1 FROM chats WHERE id = ? AND human_until > ?", chat, Date.now()).toArray().length > 0;
  }

  // Manan's replies the browser hasn't shown yet.
  repliesAfter(chat, after) {
    const now = Date.now();
    this.sql.exec("UPDATE chats SET seen = ?1 WHERE id = ?2 AND seen < ?1 - 15000", now, chat);
    return this.sql
      .exec("SELECT tg_id AS id, text FROM replies WHERE chat = ? AND tg_id > ? ORDER BY tg_id", chat, after)
      .toArray();
  }

  // Daily-ish cleanup, only while there is something to clean.
  async alarm() {
    const cutoff = Date.now() - KEEP_MS;
    this.sql.exec("DELETE FROM chats WHERE active <= ?", cutoff);
    this.sql.exec("DELETE FROM links WHERE chat NOT IN (SELECT id FROM chats)");
    this.sql.exec("DELETE FROM replies WHERE chat NOT IN (SELECT id FROM chats)");
    const [{ next }] = this.sql.exec("SELECT MIN(active) AS next FROM chats").toArray();
    if (next !== null) await this.ctx.storage.setAlarm(next + KEEP_MS);
  }
}
