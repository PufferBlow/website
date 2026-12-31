// Every picture on this page is the real client signed in to a real server. Only the people and what they say are made up.

import { useEffect, useRef, type ReactNode } from "react";

import { Shot, type ShotName } from "../components/Shot";
import { GITHUB_URL, SiteFooter, SiteNav } from "../components/SiteChrome";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const INSTALL_URL = `${GITHUB_URL}/blob/main/docs/user/install.md`;
const ROADMAP_URL = `${GITHUB_URL}/blob/main/docs/roadmap.md`;
const SDK_URL = "https://github.com/pufferblow/pypufferblow";

const link = "text-text underline decoration-text-muted underline-offset-4 transition-colors hover:decoration-text";

function Section({ id, title, text, children }: { id: string; title: string; text: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mt-28 scroll-mt-24 sm:mt-36">
      <h2 className="m-0 text-3xl sm:text-5xl">{title}</h2>
      <p className="m-0 mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">{text}</p>
      <div className="mt-10">{children}</div>
    </section>
  );
}

/** The clip plays by itself, silently, unless the visitor asked their system for less motion. */
function Clip() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) void video.current?.play().catch(() => undefined);
  }, []);
  return (
    <video
      ref={video}
      src="/shots/app.mp4"
      poster="/shots/chat.webp"
      width={1360}
      height={850}
      muted
      loop
      playsInline
      controls
      preload="metadata"
      aria-label="Screen recording of Pufferblow: a message arrives in a channel, gets a reaction and an answer, and then the person joins a voice channel."
      className="pb-shot block h-auto w-full max-sm:aspect-[4/5] max-sm:object-cover"
    />
  );
}

function Code({ title, children }: { title: string; children: string }) {
  return (
    <figure className="pb-shot m-0 min-w-0 bg-surface">
      <figcaption className="border-b border-border-secondary px-4 py-2.5 font-mono text-[13px] text-text-tertiary">{title}</figcaption>
      <pre tabIndex={0} className="m-0 overflow-x-auto px-4 py-4 font-mono text-[13px] leading-relaxed text-text-body sm:text-sm">
        <code>{children}</code>
      </pre>
    </figure>
  );
}

const CARDS: { name: ShotName; alt: string }[] = [
  { name: "card-inez", alt: "Inez's card: pink and violet, with a fish peeking over the banner and the Mapmaker role." },
  { name: "card-maya", alt: "Maya's card: brass, with a spiny frame around the picture, a link and the Server Owner role." },
  { name: "card-theo", alt: "Theo's card: blue ripples, bubbles around the picture and the Harbour watch role." },
];

// What someone deciding today has to know. Keep it in step with docs/roadmap.md in the server repository.
const NOT_YET: { what: string; detail: string }[] = [
  { what: "A stable release", detail: "The server is at 0.0.1-beta. Things break between versions, so don’t move a community here yet." },
  { what: "Downloads", detail: "There is no installer to download. You build the desktop or web client from its source." },
  { what: "End-to-end encrypted messages", detail: "Messages are encrypted in the database, but the server holds the keys, so whoever runs it can read them." },
  { what: "Channels across servers", detail: "Direct messages and follows travel between servers. Channels stay on the server they were made on." },
  { what: "Group direct messages", detail: "Direct messages are between two people." },
  { what: "Phone apps", detail: "The web client fits a phone screen. There is no app for Android or iOS." },
  { what: "HTTPS out of the box", detail: "You put your own reverse proxy in front of the server." },
];

const BOT = `from pypufferblow import Bot, BotOptions

bot = Bot(BotOptions(
    instance="https://tidepool.example",
    token="pbb_...",
))

@bot.slash("tide", description="When is the next low tide?")
def tide(ctx, day: str = "today"):
    ctx.reply(f"Low tide {day}: 11:20, 0.4 m at the slipway.")

bot.run()`;

const INSTALL = `git clone https://github.com/PufferBlow/pufferblow.git
cd pufferblow
cp .env.server.example .env   # then replace every change-me value
docker compose --env-file .env -f docker-compose.prod.server.yml up -d --build`;

export default function Home() {
  useDocumentTitle(
    "Pufferblow: a community server you run yourself",
    "Pufferblow is open-source chat and voice for communities, on a server you run. See the real app, and what it can't do yet.",
  );

  return (
    <div className="min-h-screen bg-background text-text">
      <SiteNav />

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <h1 className="pb-display m-0 max-w-4xl !text-5xl !leading-[1.05] sm:!text-6xl lg:!text-7xl">Your community, on a server you own.</h1>
        <p className="m-0 mt-6 max-w-2xl text-lg leading-relaxed text-text-body sm:text-xl">
          Pufferblow is open-source chat and voice that you host yourself. It is still in development.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={INSTALL_URL} className="pb-button-primary !px-6 !py-3.5 hover:bg-primary-hover">
            Set up a server
          </a>
          <a href="#not-yet" className="pb-button-secondary !px-6 !py-3.5 hover:bg-surface-tertiary">
            What’s missing
          </a>
        </div>

        <figure className="m-0 mt-14">
          <Clip />
          <figcaption className="mt-4 text-sm text-text-tertiary">
            The real app, on a test server. So is every other picture on this page. Only the people are made up.
          </figcaption>
        </figure>

        <Section id="profiles" title="People look like themselves" text="Pick a fish, colours, a frame, a banner and a font for your name. Or upload your own pictures.">
          <ul className="m-0 grid list-none items-start gap-6 p-0 sm:grid-cols-3">
            {CARDS.map(({ name, alt }) => (
              <li key={name} className="mx-auto w-full max-w-[300px]">
                <Shot name={name} alt={alt} />
              </li>
            ))}
          </ul>
        </Section>

        <Section id="your-server" title="So does your server" text="Choose its colours, banner and icon. Make roles with their own badge, and decide what each one may do.">
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Shot name="appearance" alt="The Appearance screen, with colours, banner patterns and a live preview of the server." />
            <Shot name="roles" alt="The Roles screen, listing Server Owner, Moderator, Harbour watch, Mapmaker and Radio crew with their badges." />
          </div>
        </Section>

        <Section
          id="federation"
          title="Two servers, one conversation"
          text="Inez has an account on tidepool.example and Lena has one on kelp.example. These are their two screens. Nobody signed up twice."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            {(
              [
                ["dm-inez", "Inez, on tidepool.example", "Inez's screen: a direct message conversation with lena@kelp.example."],
                ["dm-lena", "Lena, on kelp.example", "Lena's screen: the same conversation, with inez@tidepool.example."],
              ] as const
            ).map(([name, caption, alt]) => (
              <figure key={name} className="m-0">
                <Shot name={name} alt={alt} />
                <figcaption className="mt-3 text-sm text-text-tertiary">{caption}</figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-14 grid items-center gap-8 lg:grid-cols-[1fr_2fr]">
            <p className="m-0 text-base leading-relaxed text-text-secondary sm:text-lg">
              You decide which servers yours talks to: any of them, only the ones you approve, or none. You can block one at any time.
            </p>
            <Shot name="peers" alt="The Peers screen in allowlist mode: kelp.example is federating and spamreef.example is blocked." />
          </div>
        </Section>

        <Section
          id="calls"
          title="Private one-to-one calls"
          text="Calls between two people are end-to-end encrypted. Read the safety number to each other to check that nobody is in between. Voice channels are not end-to-end encrypted."
        >
          <div className="grid items-center gap-6 lg:grid-cols-[3fr_2fr]">
            <Shot name="call" alt="A call between Inez and Theo, marked end-to-end encrypted, above their messages." />
            <Shot name="safety" alt="The safety number window: twelve groups of digits, with a They match button." />
          </div>
        </Section>

        <Section
          id="bots"
          title="A bot in a dozen lines"
          text={
            <>
              Write it with the{" "}
              <a className={link} href={SDK_URL}>
                Python SDK
              </a>
              , and its commands show up when people type a slash.
            </>
          }
        >
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <Code title="tidekeeper.py">{BOT}</Code>
            <div className="grid min-w-0 gap-6">
              <Shot name="commands" alt="Typing a slash in the message box lists the bot's commands, /roll and /tide." />
              <Shot name="commands-reply" alt="The bot Tidekeeper answers: Low tide today: 11:20, 0.4 m at the slipway." />
            </div>
          </div>
        </Section>

        <div className="mt-28 grid gap-14 sm:mt-36 lg:grid-cols-[1fr_320px] lg:gap-20">
          <section id="not-yet" className="scroll-mt-24">
            <h2 className="m-0 text-3xl sm:text-5xl">What it doesn’t have yet</h2>
            <dl className="m-0 mt-8">
              {NOT_YET.map(({ what, detail }) => (
                <div key={what} className="grid gap-1 border-t border-border-secondary py-4 sm:grid-cols-[200px_1fr] sm:gap-6">
                  <dt className="font-semibold text-text">{what}</dt>
                  <dd className="m-0 leading-relaxed text-text-secondary">{detail}</dd>
                </div>
              ))}
            </dl>
            <p className="m-0 mt-4 text-text-secondary">
              The{" "}
              <a className={link} href={ROADMAP_URL}>
                roadmap
              </a>{" "}
              has the full list of what is built, half built and planned.
            </p>
          </section>
          <figure className="m-0 mx-auto w-full max-w-[300px]">
            <Shot name="phone" alt="The web client on a phone-sized screen, showing the general channel." />
            <figcaption className="mt-3 text-sm text-text-tertiary">The web client at phone size</figcaption>
          </figure>
        </div>

        <Section
          id="run"
          title="Run one"
          text={
            <>
              You need Docker. The{" "}
              <a className={link} href={INSTALL_URL}>
                install guide
              </a>{" "}
              covers the rest: the owner account, a domain and connecting the client.
            </>
          }
        >
          <Code title="your server">{INSTALL}</Code>
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
