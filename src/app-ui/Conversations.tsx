import { useEffect, useRef, useState, type ReactNode } from "react";
import { Hash, Lock, Mic, MicOff, Phone, PhoneOff, ShieldCheck, Timer, UserPlus, UserRound } from "lucide-react";
import { Button, type Expression } from "@pufferblow/spines";

import { Chat, newMessage, toggleReaction, type Message } from "./Chat";
import { TIDE_GAUGE } from "./messages";
import { AppFrame, Avatar, clock, HeaderIcon, HeaderSearch, MuteIcon, nameStyle, PinIcon, Still, useLater, useSeen } from "./parts";
import { ServersView } from "./ServersView";
import { ON_KELP, PEOPLE, type Person } from "./people";
import { Scaled } from "./Scaled";

/** The line over a conversation: who it is with, and what can be done about them. */
function PeerHeader({ peer, remote, onCall }: { peer: Person; remote: boolean; onCall?: () => void }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border-secondary px-[18px]">
      <Avatar src={peer.avatar} size={34} online frame={remote ? undefined : peer.look.ringSmall} />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="m-0 flex items-baseline gap-1.5 text-base font-semibold">
          <span style={nameStyle(peer)}>{peer.name}</span>
          {remote && <span className="truncate text-xs font-normal text-text-muted">@{peer.host}</span>}
        </p>
        <p className="m-0 mt-0.5 text-xs text-text-tertiary">Online</p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <HeaderIcon>
          <Lock size={17} />
        </HeaderIcon>
        <Still className="flex h-8 items-center gap-1.5 px-2 text-xs font-semibold text-text-tertiary @max-md:hidden">
          <Timer size={17} />1 day
        </Still>
        {onCall ? (
          <button type="button" aria-label={`Call ${peer.name}`} title={`Start an end-to-end encrypted call with ${peer.name}`} onClick={onCall} className="grid h-8 w-8 cursor-pointer place-items-center rounded-md text-text-tertiary transition-colors hover:bg-surface-secondary hover:text-text">
            <Phone size={17} aria-hidden="true" />
          </button>
        ) : (
          <HeaderIcon>
            <Phone size={17} />
          </HeaderIcon>
        )}
        <PinIcon />
        <HeaderIcon>
          <UserRound size={17} />
        </HeaderIcon>
        <HeaderSearch label={`@${peer.name}`} />
      </div>
    </header>
  );
}

function Beginning({ peer, remote, children }: { peer: Person; remote: boolean; children?: ReactNode }) {
  return (
    <div className="mb-4 mt-6 flex flex-col items-start px-[18px]">
      <Avatar src={peer.avatar} size={88} frame={remote ? undefined : peer.look.ringSmall} />
      <p className="m-0 mt-4 text-[28px] font-semibold leading-tight" style={{ color: peer.colour }}>
        {peer.name}
      </p>
      {remote && (
        <p className="m-0 mt-1 text-sm text-text-tertiary">
          {peer.name}@{peer.host}
        </p>
      )}
      <p className="m-0 mb-3 mt-2 text-sm text-text-tertiary">This is where your conversation starts. Messages disappear 1 day after they are sent.</p>
      {children}
    </div>
  );
}

const DM: Message[] = [
  { id: "d1", from: "inez", at: "15:12", text: "Lena! Are you on the night ferry on Friday?" },
  { id: "d2", from: "lena", at: "15:14", text: "I am. Leaving 22:40 if the fog lifts." },
  { id: "d3", from: "inez", at: "15:15", text: "Then wave at the north shore. I will be the one with the tape measure." },
  { id: "d4", from: "lena", at: "15:16", text: "I will use the big torch." },
];

/** One conversation on two servers, side by side. What is written on one screen turns up on the other. */
export function TwoServers() {
  const [here, setHere] = useState(DM);
  const [there, setThere] = useState(DM);
  const later = useLater();
  const kelp = { ...PEOPLE, ...ON_KELP };
  const sides = [
    { me: "inez", peer: "lena", people: PEOPLE, messages: here, mine: setHere, theirs: setThere, caption: "Inez, on tidepool.example" },
    { me: "lena", peer: "inez", people: kelp, messages: there, mine: setThere, theirs: setHere, caption: "Lena, on kelp.example" },
  ] as const;
  return (
    <>
      <Scaled width={1000} label="The same conversation on two servers: Inez sees it on tidepool.example, Lena on kelp.example">
        <div className="grid grid-cols-2 gap-6">
          {sides.map(({ me, peer, people, messages, mine, theirs, caption }) => (
            <AppFrame key={me} label={`${caption}: the conversation with ${peer}`} className="h-[680px]">
              <div className="flex h-full flex-col bg-surface">
                <PeerHeader peer={people[peer]} remote />
                <Chat
                  me={me}
                  target={`@${peer}`}
                  messages={messages}
                  people={people}
                  day="31 December 2026"
                  intro={
                    <Beginning peer={people[peer]} remote>
                      <Still className="pb-button-primary flex h-9 items-center gap-2 !px-3">
                        <UserPlus size={15} />
                        Add friend
                      </Still>
                    </Beginning>
                  }
                  onSend={(text, replyTo) => {
                    const message = newMessage({ from: me, at: clock(), text, replyTo });
                    mine((now) => [...now, message]);
                    later(() => theirs((now) => [...now, message]), 500);
                  }}
                />
              </div>
            </AppFrame>
          ))}
        </div>
      </Scaled>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-text-tertiary max-sm:text-xs lg:gap-6">
        {sides.map(({ caption }) => (
          <span key={caption}>{caption}</span>
        ))}
      </div>
      <ServersView messages={here} />
    </>
  );
}

const WITH_THEO: Message[] = [
  { id: "h1", from: "theo", at: "15:10", text: "Spare sensor is in the blue box by the door." },
  { id: "h2", from: "inez", at: "15:11", text: "Got it. Does it need the long cable?" },
  { id: "h3", from: "theo", at: "15:12", text: "No, that one is for the big gauge." },
];
const SAFETY_NUMBER = "14633 97416 87881 56450 44882 43041 26525 62044 91646 56781 09858 26585".split(" ");

const lasted = (seconds: number) => (seconds < 60 ? `Lasted ${seconds} sec` : `Lasted ${Math.floor(seconds / 60)} min${seconds % 60 ? ` ${seconds % 60} sec` : ""}`);

/** A call between two people, over their conversation, with the safety number beside it. No microphone is used here. */
export function CallScene() {
  const frame = useRef<HTMLDivElement>(null);
  const seen = useSeen(frame);
  const later = useLater();
  const [messages, setMessages] = useState(WITH_THEO);
  const [call, setCall] = useState<{ incoming: boolean; connected: boolean } | null>({ incoming: true, connected: true });
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [verified, setVerified] = useState(false);
  const [showNumber, setShowNumber] = useState(true);
  const connected = !!call?.connected;
  const { inez, theo } = PEOPLE;

  useEffect(() => {
    if (!seen || !connected) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [seen, connected]);

  const attempt = useRef(0);
  const start = () => {
    if (call) return;
    const mine = ++attempt.current;
    setSeconds(0);
    setMuted(false);
    setCall({ incoming: false, connected: false });
    later(() => attempt.current === mine && setCall({ incoming: false, connected: true }), 1800);
  };
  const hangUp = () => {
    if (!call) return;
    attempt.current++;
    setCall(null);
    const title = call.incoming ? "theo called you" : "You called theo";
    setMessages((now) => [...now, newMessage({ from: call.incoming ? "theo" : "inez", at: clock(), text: "", call: { incoming: call.incoming, title, lasted: connected ? lasted(seconds) : "You hung up before they answered" } })]);
  };

  return (
    <Scaled width={960} label="A call between Inez and Theo, with its safety number beside it">
      <div className="grid grid-cols-[3fr_2fr] items-center gap-6">
        <AppFrame frameRef={frame} label="A call between Inez and Theo, above their messages" className="h-[720px]">
          <div className="flex h-full flex-col bg-surface">
            <PeerHeader peer={theo} remote={false} onCall={start} />
            {call && (
              <div role="group" aria-label="Call with theo" className="flex shrink-0 flex-col items-center gap-4 border-b border-border-secondary bg-background px-4 py-6">
                <div className="flex items-center gap-5">
                  <span className="relative">
                    <Avatar src={inez.avatar} size={80} />
                    {muted && (
                      <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 grid size-7 place-items-center rounded-full bg-surface-tertiary text-error-text shadow-[0_0_0_3px_var(--color-background)]">
                        <MicOff size={14} />
                      </span>
                    )}
                  </span>
                  <Avatar src={theo.avatar} size={80} className={connected ? "" : "animate-pulse opacity-60"} />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-text-secondary">
                  {connected ? <span className="tabular-nums">{`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}</span> : "Calling…"}
                  {connected && (
                    <button type="button" onClick={() => setShowNumber(true)} className={`inline-flex cursor-pointer items-center gap-1.5 text-xs hover:text-text ${verified ? "text-success" : "text-text-tertiary"}`}>
                      {verified ? <ShieldCheck size={13} aria-hidden="true" /> : <Lock size={13} aria-hidden="true" />}
                      End-to-end encrypted · {verified ? "verified" : "not verified"}
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {connected && (
                    <button
                      type="button"
                      aria-label={muted ? "Unmute" : "Mute"}
                      aria-pressed={muted}
                      onClick={() => setMuted((v) => !v)}
                      className={`grid size-12 cursor-pointer place-items-center rounded-full transition-colors ${muted ? "bg-error/14 text-error-text hover:bg-error/22" : "bg-surface-secondary text-text hover:bg-surface-tertiary"}`}
                    >
                      {muted ? <MicOff size={20} /> : <Mic size={20} />}
                    </button>
                  )}
                  <Button variant="destructive" size="none" type="button" aria-label="Hang up" onClick={hangUp} className="grid size-12 cursor-pointer place-items-center rounded-full">
                    <PhoneOff size={20} />
                  </Button>
                </div>
              </div>
            )}
            <Chat
              me="inez"
              target="@theo"
              messages={messages}
              day="31 December 2026"
              intro={<Beginning peer={theo} remote={false} />}
              onSend={(text, replyTo) => setMessages((now) => [...now, newMessage({ from: "inez", at: clock(), text, replyTo })])}
              onReact={(id, face: Expression) => setMessages((now) => toggleReaction(now, id, face, "inez"))}
            />
          </div>
        </AppFrame>

        {showNumber && (
          <div role="group" aria-label="Safety number" className="pb-app mx-auto w-full max-w-md rounded-xl bg-surface-tertiary p-6 text-text shadow-modal">
            <p className="pb-title m-0">Safety number</p>
            <p className="m-0 mb-4 mt-1.5 text-sm text-text-tertiary">If theo reads you the same digits (in person, or over another app), nobody can be listening in between you.</p>
            <p className="m-0 grid grid-cols-4 gap-x-4 gap-y-2 text-center font-mono text-base tabular-nums ">
              {SAFETY_NUMBER.map((group) => (
                <span key={group}>{group}</span>
              ))}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowNumber(false)}>
                Close
              </Button>
              {!verified && <Button onClick={() => setVerified(true)}>They match</Button>}
            </div>
          </div>
        )}
      </div>
    </Scaled>
  );
}

/** A channel where the bot's command is one press away. */
export function BotScene({ className }: { className?: string }) {
  const [messages, setMessages] = useState(TIDE_GAUGE);
  const later = useLater();
  const add = (message: Message) => setMessages((now) => [...now, message]);
  const react = (id: string, face: Expression) => setMessages((now) => toggleReaction(now, id, face, "inez"));
  return (
    <AppFrame label="The tide-gauge channel, with the bot's command offered over the message box" className={className}>
      <div className="flex h-full flex-col bg-surface">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border-secondary px-[18px]">
          <Hash size={18} aria-hidden="true" className="shrink-0 text-text-tertiary" />
          <p className="m-0 flex-1 truncate text-xl font-semibold">tide-gauge</p>
          <MuteIcon />
          <PinIcon />
        </header>
        <Chat
          me="inez"
          target="#tide-gauge"
          messages={messages}
          draft="/"
          onSend={(text, replyTo) => add(newMessage({ from: "inez", at: clock(), text, replyTo }))}
          onReact={react}
          onCommand={(day) => later(() => add(newMessage({ from: "bot", at: clock(), text: `Low tide ${day}: 11:20, 0.4 m at the slipway.` })), 600)}
        />
      </div>
    </AppFrame>
  );
}
