// Answers that need no AI. Used for the most common openers, which saves quota,
// and for everything when the AI is unavailable (usually the free daily quota
// ran out), so the chat never goes dark. Keep the facts in step with knowledge.md.

const GREETING = /^(he+y*|hi+|hello|hiya|yo+|sup|good (morning|afternoon|evening))?[\s,!.]*(there|manan)?[\s,!.]*(what'?s up|wh?ats up|how are you|how'?s it going)?[\s!?.]*$/i;
const HELLO = "Hey! What brings you by?";

const NOW =
  "He builds voice and chat AI agents for small businesses at Rocket Agency, and he's also a software engineer on WeatherCAN, Canada's national weather app, where he leads a team of 4.";
const AGENTS =
  "At Rocket Agency he builds and runs voice and chat agents for small businesses, for things like restaurant reservations and real estate bookings. They resolve about 60% of inbound calls and tickets on their own.";
const FIT =
  "Happy to check. Paste the job description here, or tell me the title and the main things you need.";
const PROJECTS =
  "Quite a few! Goal Getter, an iOS habit tracker with 1,000+ monthly users, Countries Quiz, a geography game, and Autonomy City, a self-driving simulator that runs in your browser. He also co-founded RentPlay, a rewards platform for renters.";

// First match wins, so the specific topics come before the general ones.
const TOPICS = [
  [/\bmaybliss\b/i, "Maybliss is a support chat agent he built for an online store, connected to Shopify, Gorgias and HubSpot. It went live in 2 weeks and resolves about half of its 200 weekly chats without a person."],
  [/\bworkout ?wiz\b/i, "WorkoutWiz is his workout tracker for iPhone and Apple Watch, with 3D exercise demos. It's coming to the App Store."],
  [/\b(study|studied|school|university|degree|education|college)\b/i, "He has a BSc in Computer Science and Statistical Machine Learning from the University of Toronto, finished in 2019."],
  [/\bwattpad\b/i, "At Wattpad he led the new Comments experience on iOS, in an app with 90M+ users. Engagement went up 300%."],
  [/\b(td|bank)\b/i, "At TD he built iOS features for accounts and transfers, and helped it become the first Canadian bank to ship Face ID and Touch ID."],
  [/\brentplay\b/i, "RentPlay was a rewards platform for renters that he co-founded and led as CTO. It grew to 1,000+ users and 100 merchants before it wound down in 2025."],
  [/\b(weather\w*|environment canada|eccc|government)\b/i, "He works on WeatherCAN, Canada's national weather app with 5M+ monthly users, and leads a team of 4 there. He also led its original launch."],
  [/\b(agents?|voice|chatbots?|ai|llms?|rocket)\b/i, AGENTS],
  [/\b(projects?|built|build|apps?|portfolio|side)\b/i, PROJECTS],
  [/\b(open to|looking for|available for work|next role|new role)\b/i, "Yes, he's open to AI engineer and senior software engineering roles, in Calgary, remote or in the US."],
  [/\b(where|located|location|based|remote)\b/i, "He's based in Calgary, Alberta."],
  [/\b(skills?|stack|languages?|tech|python|typescript|javascript|swift|ios|react|node)\b/i, "Mostly Python, TypeScript and Swift, with Node, React and SwiftUI. He's done about 9 years of iOS and has had AI agents in production since 2025."],
  [/\b(hobb\w*|interests?|fun|travel\w*|free time)\b/i, "He's into hiking, pickleball, film, fitness and travel. Recent trips include Mexico City, Japan and Sydney."],
  [/\bwhat (does|do|is) (he|manan)\b.*\b(do|doing)\b|\b(work|works|jobs?|current\w*|experience|career|background|resume)\b|\b(who is|who'?s|about) (he|him|manan)\b/i, NOW],
];

const SELLER = /\b(we|i) (sell|offer|provide)\b|\b(seo|our services|pitch)\b/i;
const FRIEND = /\b(friend|cousin|brother|sister|uncle|aunt|classmate|roommate)\b/i;
const LEAD =
  /\brecruiter\b|\bhiring (a|an|for|manager)\b|\b(we'?re|we are|i'?m|i am) hiring\b|\bhire (him|manan)\b|\b(have|got) (a|an) [\w\s-]{0,40}\b(role|position|opening|project)\b|\bwe need (a|an)\b|\b(build|make) (me|us) (a|an)\b|\bfor (my|our) (business|company|restaurant|shop|store|startup|clinic)\b|\b(speak|talk) at (our|my)\b/i;
const WANTS_HIM =
  /\b(talk|speak|chat|call|contact|reach|meet|e-?mail|connect|message|phone|linkedin|salary|rates?|charge|cost|price|pricing|quote|availability|notice period)\b|\bwhen (can|could) he start\b/i;

// The very first message, if it's one we always get. No AI call needed.
export function instantAnswer(history) {
  if (history.length !== 1) return null;
  const text = history[0].content.trim();
  if (text && GREETING.test(text)) return HELLO;
  return (
    {
      "What does Manan do today?": NOW,
      "Tell me about his voice and chat agent work": AGENTS,
      "What projects has he built?": PROJECTS,
      "Is he a fit for my role?": FIT,
    }[text] || null
  );
}

// The AI is unavailable: what to do about the latest message. `step` is
// "loopIn" when a lead needs Manan himself, otherwise there's a `text`.
export function basicAnswer(history) {
  const said = history.filter((m) => m.role === "user").map((m) => m.content);
  const text = (said.at(-1) || "").trim();
  const all = said.join("\n");
  if (GREETING.test(text)) return { text: HELLO };
  if (/^(thanks?|thank you|thx|ty|ok(ay)?|cool|great|nice|bye|got it)\b.{0,25}$/i.test(text)) return { text: "Anytime!" };
  if (SELLER.test(all)) return { text: "Thanks, but he isn't taking pitches through this chat." };
  if (FRIEND.test(text)) return { text: "Nice to meet a friend of his! This chat's mostly for work stuff, so your best bet is to text him directly." };
  if (WANTS_HIM.test(all) && LEAD.test(all)) {
    if (WANTS_HIM.test(text) || LEAD.test(text)) return { step: "loopIn" };
  } else if (WANTS_HIM.test(text)) return { text: "Maybe! Who are you with, and what's it about?" };
  const topic = TOPICS.find(([match]) => match.test(text));
  return { text: topic ? topic[1] : "I can only cover the basics right now, and that one's beyond me. Try me on his work, projects, skills or background, or ask again later." };
}
