// ─────────────────────────────────────────────────────────────────────────
//  All site content lives here. Edit this file to update the portfolio —
//  no component code needed. Lines marked  // ✏️ EDIT  are placeholders
//  Shreya should replace with real details.
// ─────────────────────────────────────────────────────────────────────────

export const profile = {
  name: "Shreya Deshpande",
  titles: ["Software Engineer", "Creative Builder", "Problem Solver"],
  tagline: "I build things because I can't stop asking…",
  taglineAccent: "“what if?”",
  // ✏️ EDIT — fill these in
  email: "you@example.com",
  resumeUrl: "/resume.pdf", // drop resume.pdf into portfolio/public/
  github: "https://github.com/shre-yeah",
  linkedin: "https://www.linkedin.com/in/your-handle", // ✏️ EDIT
};

// About copy shown inside the apartment ("Who lives here?")
export const about = [
  "A curious builder who turns “what if?” into working software.",
  "I like projects that solve tiny, annoying problems — and I design first, then regret later.",
  "Currently a full-stack intern, forever debugging with too much coffee and not enough sleep.",
];

// OS-style stat bars (0–10)
export const stats = [
  { label: "Creativity", value: 7 },
  { label: "Curiosity", value: 10 },
  { label: "Debugging Persistence", value: 9 },
  { label: "Coffee", value: 8 },
  { label: "Sleep", value: 1 },
];

// Inventory / backpack chips
export const inventory = [
  "Java", "Python", "React", "FastAPI", "MongoDB", "Docker", "AI / GenAI",
];

// Project notebook — one entry per page.
// Keep the shape; replace the copy with your real projects.
export const projects = [
  {
    name: "CodeSensei",
    tag: "AI · Education",
    problem: "Learning to code alone is lonely and easy to quit.", // ✏️ EDIT
    stack: ["Python", "FastAPI", "React", "LLMs"], // ✏️ EDIT
    journey:
      "Built an AI mentor that explains, not just answers — meeting learners where they are.", // ✏️ EDIT
    learned: "How to make an LLM feel like a patient teacher instead of a search box.", // ✏️ EDIT
    github: "https://github.com/shre-yeah", // ✏️ EDIT — repo link
  },
  {
    name: "Feed(come)Back",
    tag: "AI · Developer tools",
    problem: "Feedback on your code is slow, vague, and arrives too late.", // ✏️ EDIT
    stack: ["Python", "SQLAlchemy", "PostgreSQL", "LLMs"], // ✏️ EDIT
    journey:
      "A mentor-mode assistant that reviews and specs instead of ghost-writing your code.", // ✏️ EDIT
    learned: "Good tooling teaches; it doesn't do the work for you.", // ✏️ EDIT
    github: "https://github.com/shre-yeah", // ✏️ EDIT
  },
  {
    name: "Your next build",
    tag: "✏️ EDIT",
    problem: "Add your third project here — copy the shape above.",
    stack: ["Tech", "Stack", "Here"],
    journey: "What building it was actually like.",
    learned: "The one thing you'd tell past-you.",
    github: "https://github.com/shre-yeah",
  },
];

// Train-station timeline — order = journey
export const timeline = [
  { station: "College", note: "Where the curiosity caught fire." }, // ✏️ EDIT notes
  { station: "CodeSensei", note: "First real build that taught back." },
  { station: "Hackathon", note: "48 hours, 3 coffees, 1 demo that worked." },
  { station: "Internship", note: "Full-stack, in the deep end — on purpose." },
  { station: "Next Stop?", note: "Still boarding. Say hi if you're hiring." },
];

// Fun facts — "Press Me" cycles through these
export const funFacts = [
  "I once spent 4 hours debugging because of one comma.",
  "I like building projects that solve tiny annoying problems.",
  "I accidentally design first and regret later.",
  "I once made a Chrome extension because YouTube kept distracting me.",
];

// Current quest — things in progress (updates when you edit this list)
export const quest = [
  { label: "Full-Stack Intern", done: true },
  { label: "Learning Networking", done: false },
  { label: "DSA", done: false },
  { label: "Building AI agents", done: false },
];

// Record-player playlist. Paste Spotify TRACK links (Share > Copy Song Link).
// Add or reorder freely — the player fetches each song's real title and cover
// from Spotify automatically, so you only need the link. The name under each
// song is this playlist's name, not a per-song artist.
export const playlistName = "late night's builds";
export const playlist = [
  "https://open.spotify.com/track/1ZreCbCSHpRcvqYpXlxnYC",
  // "https://open.spotify.com/track/<id>",   // ✏️ add more songs here
];

// Wall of failures — click to read the funny story
export const failures = [
  { thing: "Kubernetes", story: "Spun up a cluster to serve one static page. Served nothing for a week." }, // ✏️ EDIT
  { thing: "Docker", story: "Dockerized an app so well that even I couldn't run it anymore." }, // ✏️ EDIT
  { thing: "MongoDB", story: "Schema-less, they said. Freedom, they said. Then came the migration." }, // ✏️ EDIT
  { thing: "CSS", story: "Centered a div. Eventually. We don't talk about how." }, // ✏️ EDIT
];
