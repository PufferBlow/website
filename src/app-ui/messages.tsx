import type { Message } from "./Chat";

/** What the made-up people of tidepool.example have been saying. */

export type ChannelId = "announcements" | "general" | "crew" | "maps" | "tide-gauge";

const k = (text: string) => <span className="hljs-keyword">{text}</span>;
const fn = (text: string) => <span className="hljs-title function_">{text}</span>;
const built = (text: string) => <span className="hljs-built_in">{text}</span>;
const num = (text: string) => <span className="hljs-number">{text}</span>;

export const TIDE_GAUGE: Message[] = [
  { id: "t1", from: "theo", at: "10:16", text: "Gauge firmware is on v3 now. Battery should last the winter." },
  { id: "t2", from: "jonas", at: "10:20", text: "it said that last winter" },
  {
    id: "t3",
    from: "theo",
    at: "10:24",
    text: "Last winter it was in a jam jar.",
    code: {
      lang: "python",
      lines: [
        <>
          {k("def")} {fn("height")}(<span className="hljs-params">mm: {built("int")}</span>) -&gt; {built("float")}:
        </>,
        <>
          {"    "}
          {k("return")} {built("round")}((SENSOR_MM - mm) / {num("1000")}, {num("2")})
        </>,
      ],
      after: "This bit was the bug: it subtracted the wrong way round, so high tide was low tide.",
    },
  },
  { id: "t4", from: "sam", at: "10:28", text: "That explains a lot about Tuesday." },
];

export const FIRST_MESSAGES: Record<ChannelId, Message[]> = {
  announcements: [{ id: "a1", from: "maya", at: "09:02", text: "Server moved to the new machine. Same address, quieter fan." }],
  general: [
    { id: "g1", from: "sam", at: "11:41", text: "Morning. Fog so thick I walked into my own boat.", reactions: { happy: ["theo", "inez"], sleepy: ["maya"] } },
    { id: "g2", from: "jonas", at: "11:45", text: "which boat" },
    { id: "g3", from: "sam", at: "11:46", text: "The one I walked into, Jonas.", reactions: { wink: ["maya", "theo", "wren"] } },
    { id: "g4", from: "priya", at: "12:43", text: "Radio check at 18:00 tonight if anyone wants to listen in. We found an old marine set in the shed and it works.", reactions: { surprised: ["sam"] } },
    { id: "g5", from: "wren", at: "12:47", text: "I'm in. Bringing the good headphones." },
    { id: "g6", from: "inez", at: "13:38", text: "Finished the north shore redraw. The sandbar moved about forty metres since autumn, so the old map is wrong now.", reactions: { happy: ["maya", "theo", "wren"], surprised: ["sam"] } },
    { id: "g7", from: "theo", at: "13:45", replyTo: "g6", text: "That matches the gauge. Low tide has been creeping lower all week." },
    { id: "g8", from: "maya", at: "14:10", text: "For anyone planning the weekend: **Saturday 11:20** is the lowest one.", reactions: { happy: ["inez", "sam"] } },
    { id: "g9", from: "inez", at: "14:14", text: "Perfect, I can walk out and measure it." },
    { id: "g10", from: "wren", at: "14:41", text: "Can I come? I will hold the tape.", reactions: { happy: ["inez"] } },
    { id: "g11", from: "theo", at: "15:00", text: "@inez take the spare sensor with you? It logs on its own, just switch it on." },
  ],
  crew: [{ id: "c1", from: "maya", at: "12:05", text: "Keep an eye on the join requests this week." }],
  maps: [{ id: "m1", from: "inez", at: "13:20", text: "North shore, second draft. Tell me what I got wrong." }],
  "tide-gauge": TIDE_GAUGE,
};

/** Arrives while someone looks at the page. */
export const INCOMING = { from: "wren", text: "Low tide in twenty minutes. Boots on!" } as const;
