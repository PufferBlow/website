// The screens on this page are the app's own, rebuilt in src/app-ui. Only the people and what they say are made up.

import type { ReactNode } from "react";

import { AppearanceScreen } from "../app-ui/AppearanceScreen";
import { ChatScreen } from "../app-ui/ChatScreen";
import { BotScene, CallScene, TwoServers } from "../app-ui/Conversations";
import { PeersScreen } from "../app-ui/PeersScreen";
import { PEOPLE } from "../app-ui/people";
import { ProfileCard } from "../app-ui/ProfileCard";
import { RolesScreen } from "../app-ui/RolesScreen";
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

function Code({ title, children }: { title: string; children: string }) {
  return (
    <figure className="m-0 min-w-0 overflow-hidden rounded-xl bg-surface shadow-[0_0_0_1px_var(--color-border)]">
      <figcaption className="border-b border-border-secondary px-4 py-2.5 font-mono text-[13px] text-text-tertiary">{title}</figcaption>
      <pre tabIndex={0} className="m-0 overflow-x-auto px-4 py-4 font-mono text-[13px] leading-relaxed text-text-body sm:text-sm">
        <code>{children}</code>
      </pre>
    </figure>
  );
}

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

        {/* As wide as the window allows, up to the size the app opens at. */}
        <figure className="relative left-1/2 m-0 mt-14 w-[min(100vw-2rem,1360px)] -translate-x-1/2">
          <ChatScreen lively label="Pufferblow's main screen, open on a channel" className="h-[min(850px,max(600px,calc(100svh-100px)))]" />
          <figcaption className="mt-4 text-sm text-text-tertiary">
            The app’s screens, rebuilt to work on this page. Open a channel, write something, join the Boathouse, press someone’s name. The people are made up and nothing you type is sent.
          </figcaption>
        </figure>

        <Section id="profiles" title="People look like themselves" text="Pick a fish, colours, a frame, a banner and a font for your name. Or upload your own pictures.">
          <ul className="m-0 grid list-none items-start gap-6 p-0 sm:grid-cols-3">
            {[PEOPLE.inez, PEOPLE.maya, PEOPLE.theo].map((person) => (
              <li key={person.name} className="mx-auto w-full max-w-[300px]">
                <ProfileCard person={person} />
              </li>
            ))}
          </ul>
        </Section>

        <Section id="your-server" title="So does your server" text="Choose its colours, banner and icon. Make roles with their own badge, and decide what each one may do.">
          <div className="grid gap-6">
            <AppearanceScreen className="h-[760px]" />
            <RolesScreen />
          </div>
        </Section>

        <Section
          id="federation"
          title="Two servers, one conversation"
          text="Inez has an account on tidepool.example and Lena has one on kelp.example. These are their two screens. Write on one and it arrives on the other."
        >
          <TwoServers />
          <p className="m-0 mb-10 mt-20 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
            You decide which servers yours talks to: any of them, only the ones you approve, or none. You can block one at any time.
          </p>
          <PeersScreen />
        </Section>

        <Section
          id="calls"
          title="Private one-to-one calls"
          text="Calls between two people are end-to-end encrypted. Read the safety number to each other to check that nobody is in between. Voice channels are not end-to-end encrypted."
        >
          <CallScene />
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
              , and its commands show up when people type a slash. Run this one.
            </>
          }
        >
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <Code title="tidekeeper.py">{BOT}</Code>
            <BotScene className="h-[560px] min-w-0" />
          </div>
        </Section>

        <div className="mt-28 grid gap-14 sm:mt-36 lg:grid-cols-[1fr_375px] lg:gap-16">
          <section id="not-yet" className="scroll-mt-24">
            <h2 className="m-0 text-3xl sm:text-5xl">What it doesn’t have yet</h2>
            <dl className="m-0 mt-8">
              {NOT_YET.map(({ what, detail }) => (
                <div key={what} className="grid gap-1 border-t border-border-secondary py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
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
          <figure className="m-0 mx-auto w-full max-w-[375px]">
            <ChatScreen me="priya" label="The web client in a phone-sized window" className="h-[640px]" />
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
