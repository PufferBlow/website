// The screens on this page are the app's own, rebuilt in src/app-ui. Only the people and what they say are made up.

import type { ReactNode } from "react";

import { AppearanceScreen } from "../app-ui/AppearanceScreen";
import { ChatScreen } from "../app-ui/ChatScreen";
import { BotScene, CallScene, TwoServers } from "../app-ui/Conversations";
import { PeersScreen } from "../app-ui/PeersScreen";
import { PEOPLE } from "../app-ui/people";
import { ProfileCard } from "../app-ui/ProfileCard";
import { RolesScreen } from "../app-ui/RolesScreen";
import { Scaled } from "../app-ui/Scaled";
import { GITHUB_URL, ROADMAP_URL, SiteFooter, SiteNav } from "../components/SiteChrome";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const INSTALL_URL = `${GITHUB_URL}/blob/main/docs/user/install.md`;
const SDK_URL = "https://github.com/pufferblow/pypufferblow";

const link = "text-text underline decoration-text-muted underline-offset-4 transition-colors hover:decoration-text";

function Section({ id, title, text, children }: { id: string; title: string; text: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mt-20 scroll-mt-24 sm:mt-36">
      <h2 className="m-0 text-3xl sm:text-5xl">{title}</h2>
      <p className="m-0 mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">{text}</p>
      <div className="mt-7 sm:mt-10">{children}</div>
    </section>
  );
}

function Code({ title, wrap = false, children }: { title: string; /** Commands may break over lines on a phone. Code may not. */ wrap?: boolean; children: string }) {
  return (
    <figure className="m-0 min-w-0 overflow-hidden rounded-xl bg-surface shadow-[0_0_0_1px_var(--color-border)]">
      <figcaption className="border-b border-border-secondary px-4 py-2.5 font-mono text-[13px] text-text-tertiary">{title}</figcaption>
      <pre tabIndex={0} className={`m-0 overflow-x-auto px-4 py-4 font-mono text-[13px] leading-relaxed text-text-body sm:text-sm ${wrap ? "max-sm:whitespace-pre-wrap max-sm:[overflow-wrap:anywhere]" : ""}`}>
        <code>{children}</code>
      </pre>
    </figure>
  );
}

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
    "Pufferblow is open-source chat and voice for communities, on a server you run. Try the app's screens on the page.",
  );

  return (
    <div className="min-h-screen bg-background text-text">
      <SiteNav />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8 lg:pt-24">
        <h1 className="pb-display m-0 max-w-4xl text-balance !text-[2.6rem] !leading-[1.08] sm:!text-6xl sm:!leading-[1.05] lg:!text-7xl">Your community, on a server you own.</h1>
        <p className="m-0 mt-6 max-w-2xl text-lg leading-relaxed text-text-body sm:text-xl">
          Pufferblow is open-source chat and voice that you host yourself. It is still in development.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={INSTALL_URL} className="pb-button-primary !px-6 !py-3.5 hover:bg-primary-hover">
            Set up a server
          </a>
          <a href={ROADMAP_URL} className="pb-button-secondary !px-6 !py-3.5 hover:bg-surface-tertiary">
            Read the roadmap
          </a>
        </div>

        {/* As wide as the window allows, up to the size the app opens at. */}
        <figure className="relative left-1/2 m-0 mt-10 w-[min(100%,1360px)] sm:mt-14 sm:w-[min(100vw-2rem,1360px)] -translate-x-1/2">
          <Scaled width={1120} label="Pufferblow's main screen, open on a channel">
            <ChatScreen lively label="Pufferblow's main screen, open on a channel" className="h-[700px] lg:h-[min(850px,max(600px,calc(100svh-100px)))]" />
          </Scaled>
          <figcaption className="mt-4 text-sm text-text-tertiary">
            <span className="lg:hidden">The app on a desktop, scaled to your screen. On a computer you can try it on this page. The people are made up.</span>
            <span className="max-lg:hidden">The app’s screens, rebuilt to work on this page. Open a channel, write something, join the Boathouse, press someone’s name. The people are made up and nothing you type is sent.</span>
          </figcaption>
        </figure>

        <Section id="profiles" title="People look like themselves" text="Pick a fish, colours, a frame, a banner and a font for your name. Or upload your own pictures.">
          {/* On a phone the cards are a row to swipe through, with the next one peeking in. */}
          <ul className="-mx-4 my-0 flex list-none snap-x snap-mandatory scroll-px-4 items-start gap-4 overflow-x-auto px-4 pb-8 pt-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:p-0">
            {[PEOPLE.inez, PEOPLE.maya, PEOPLE.theo].map((person) => (
              <li key={person.name} className="shrink-0 snap-start sm:mx-auto sm:w-full sm:max-w-[300px]">
                <ProfileCard person={person} />
              </li>
            ))}
          </ul>
        </Section>

        <Section id="your-server" title="So does your server" text="Choose its colours, banner and icon. Make roles with their own badge, and decide what each one may do.">
          <div className="grid gap-6">
            <Scaled width={960} label="The Appearance screen of the control panel">
              <AppearanceScreen className="h-[760px]" />
            </Scaled>
            <Scaled width={960} label="The Roles screen of the control panel">
              <RolesScreen />
            </Scaled>
          </div>
        </Section>

        <Section
          id="federation"
          title="Two servers, one conversation"
          text={
            <>
              Inez has an account on tidepool.example and Lena has one on kelp.example. These are their two screens. <span className="lg:hidden">What one writes arrives on the other.</span>
              <span className="max-lg:hidden">Write on one and it arrives on the other.</span> Their messages and files are end-to-end encrypted, so neither server can read them.
            </>
          }
        >
          <TwoServers />
          <p className="m-0 mb-7 mt-14 max-w-2xl sm:mb-10 sm:mt-20 text-base leading-relaxed text-text-secondary sm:text-lg">
            You decide which servers yours talks to: any of them, only the ones you approve, or none. You can block one at any time.
          </p>
          <Scaled width={960} label="The Peers screen of the control panel">
            <PeersScreen />
          </Scaled>
        </Section>

        <Section
          id="calls"
          title="Private one-to-one calls"
          text="Calls between two people are end-to-end encrypted. Read the safety number to each other to check that nobody is in between."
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
              , and its commands show up when people type a slash.<span className="max-lg:hidden"> Run this one.</span>
            </>
          }
        >
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <Code title="tidekeeper.py">{BOT}</Code>
            <Scaled width={520} label="A channel in the app, with the bot's command offered over the message box">
              <BotScene className="h-[400px] lg:h-[560px]" />
            </Scaled>
          </div>
        </Section>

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
          <Code title="your server" wrap>{INSTALL}</Code>
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
