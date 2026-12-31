import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeftRight, ChevronDown, ChevronRight, Hash, HeadphoneOff, Headphones, Loader2, Lock, Menu, Mic, MicOff, Phone, PhoneOff, Plus, Settings, SignalHigh, Users, Volume2 } from "lucide-react";
import { PufferblowBrand, SpaceIcon, type Expression } from "@pufferblow/spines";

import { Chat, newMessage, toggleReaction, type Message } from "./Chat";
import { FIRST_MESSAGES, INCOMING, type ChannelId } from "./messages";
import { AppFrame, Avatar, clock, HeaderSearch, MuteIcon, nameStyle, PersonBadge, PinIcon, Still, useLater, useSeen } from "./parts";
import { HOME, PEOPLE, type Person, type PersonId } from "./people";
import { ProfileCard } from "./ProfileCard";
import { ServerBanner, TIDEPOOL_LOOK } from "./ServerCard";
import { serverLookOf } from "./serverLook";

interface TextChannel {
  id: ChannelId;
  topic: string;
  /** Only the people let in see it. */
  locked?: PersonId[];
}

const GROUPS: { name: string; channels: TextChannel[] }[] = [
  {
    name: "Harbour",
    channels: [
      { id: "announcements", topic: "Read this one." },
      { id: "general", topic: "The harbour wall. Lean on it." },
    ],
  },
  {
    name: "Workshop",
    channels: [
      { id: "crew", topic: "Moderators only.", locked: ["maya", "theo", "inez"] },
      { id: "maps", topic: "Charts, sketches, coastlines." },
      { id: "tide-gauge", topic: "The sensor at the slipway, and arguments about it." },
    ],
  },
];
const CHANNELS = GROUPS.flatMap((g) => g.channels);

const VOICE = ["Boathouse", "Radio room"] as const;
type VoiceId = (typeof VOICE)[number];
const IN_VOICE: Record<VoiceId, PersonId[]> = { Boathouse: ["theo", "wren", "sam"], "Radio room": [] };

/** Role by role, as the member list groups them. */
const MEMBERS: { label: string; people: PersonId[] }[] = [
  { label: "Server Owner", people: ["maya"] },
  { label: "Harbour watch", people: ["theo"] },
  { label: "Mapmaker", people: ["inez"] },
  { label: "Radio crew", people: ["priya", "wren"] },
  { label: "Members", people: ["lena", "jonas", "sam"] },
];

const look = serverLookOf(HOME, TIDEPOOL_LOOK);

const dockButton = "grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-md transition-colors duration-(--motion-fast) hover:bg-active hover:text-text";

/** Who is talking: someone different every couple of seconds, while the screen has been seen. */
function useSpeaker(count: number, on: boolean) {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!on || count === 0) return;
    const id = window.setInterval(() => setTurn((t) => t + 1), 2200);
    return () => window.clearInterval(id);
  }, [on, count]);
  return on && count > 0 ? turn % count : -1;
}

function ServerRail({ connected }: { connected: boolean }) {
  return (
    <div className="flex w-[72px] shrink-0 flex-col items-center gap-2.5 pt-1.5">
      <Still className="grid h-12 w-12 place-items-center rounded-lg bg-surface-secondary text-[#f2f2f2]">
        <PufferblowBrand size={30} tone="current" />
      </Still>
      <span className="h-0.5 w-7 shrink-0 rounded bg-border-secondary" />
      <Still className="relative flex w-full justify-center">
        <span className="absolute left-0 top-1/2 h-9 w-1 -translate-y-1/2 rounded-r bg-text" />
        <span className="relative size-12">
          <SpaceIcon id={HOME} name="Tidepool" look={look.icon} size={48} radius={12} />
          {connected && (
            <span className="absolute -bottom-1.5 -left-1.5 grid size-5 place-items-center rounded-full bg-success text-black shadow-[0_0_0_3px_var(--color-background)]">
              <Volume2 size={11} />
            </span>
          )}
        </span>
      </Still>
      <Still className="grid h-12 w-12 place-items-center rounded-full bg-surface-secondary text-text-tertiary">
        <Plus size={20} />
      </Still>
    </div>
  );
}

function GroupLabel({ name, open, onToggle }: { name: string; open: boolean; onToggle: () => void }) {
  const Icon = open ? ChevronDown : ChevronRight;
  return (
    <button type="button" aria-expanded={open} onClick={onToggle} className="pb-section-label flex w-full cursor-pointer items-center gap-1.5 px-2.5 pb-1.5 pt-3.5 text-left hover:text-text">
      <Icon size={11} aria-hidden="true" />
      {name}
    </button>
  );
}

function VoiceRow({ name, inCall, connected, connecting, speaking, muted, me, onJoin }: { name: VoiceId; inCall: PersonId[]; connected: boolean; connecting: boolean; speaking: number; muted: boolean; me: PersonId; onJoin: () => void }) {
  const [open, setOpen] = useState(true);
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <div>
      <div className="relative">
        <button
          type="button"
          aria-expanded={inCall.length > 0 ? open : undefined}
          onClick={() => setOpen((v) => !v)}
          className={`flex h-[34px] w-full cursor-pointer items-center gap-2 rounded-sm pl-2.5 text-left text-sm transition-colors duration-(--motion-fast) hover:bg-surface-secondary ${connected ? "font-semibold text-success" : "text-text-tertiary"}`}
        >
          {connecting ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
          <span className="truncate">{name}</span>
          {inCall.length > 0 && <Chevron size={12} className="shrink-0 text-text-muted" aria-hidden="true" />}
        </button>
        {inCall.length > 0 && (
          <span aria-hidden="true" className="pointer-events-none absolute right-[3.75rem] top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full bg-surface-secondary px-1.5 py-px text-xs font-medium tabular-nums text-text-muted">
            <Users size={11} />
            {inCall.length}
          </span>
        )}
        {connected ? (
          <span title="You are in this call" className="absolute right-8 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center text-success">
            <SignalHigh size={15} aria-hidden="true" />
          </span>
        ) : (
          <button type="button" disabled={connecting} title="Join" aria-label={`Join voice channel ${name}`} onClick={onJoin} className="absolute right-8 top-1/2 grid h-6 w-6 -translate-y-1/2 cursor-pointer place-items-center rounded-md bg-surface-secondary text-text-body hover:bg-active hover:text-text disabled:opacity-50">
            <Phone size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      {open && inCall.length > 0 && (
        <ul aria-label={`In ${name}`} className="m-0 mb-1 ml-[22px] mt-0.5 list-none space-y-px p-0">
          {inCall.map((id, i) => (
            <li key={id} className="flex h-7 items-center gap-2 rounded-md pl-2 pr-1.5 text-sm text-text-body">
              <Avatar src={PEOPLE[id].avatar} size={22} speaking={i === speaking && !(id === me && muted)} />
              <span className="min-w-0 flex-1 truncate">{id}</span>
              {id === me && muted && <MicOff size={12} aria-label="Muted" className="shrink-0 text-text-muted" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MemberList({ className, onPerson }: { className: string; onPerson: (id: PersonId, from: HTMLElement) => void }) {
  return (
    <aside aria-label="Members" className={`w-60 shrink-0 overflow-y-auto rounded-lg bg-background-secondary px-2.5 py-3 ${className}`}>
      {MEMBERS.map(({ label, people }) => (
        <section key={label}>
          <p className="pb-section-label m-0 px-1.5 pb-1.5 pt-3">
            {label} — {people.length}
          </p>
          {people.map((id) => {
            const member: Person = PEOPLE[id];
            return (
              <button key={id} type="button" onClick={(e) => onPerson(id, e.currentTarget)} className="flex w-full cursor-pointer items-center gap-2.5 rounded-sm p-1.5 text-left transition-colors duration-(--motion-fast) hover:bg-surface-secondary">
                <Avatar src={member.avatar} size={32} online frame={member.look.ringSmall} ringColor="var(--color-background-secondary)" />
                <span className="block min-w-0 leading-tight">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-semibold" style={nameStyle(member)}>
                      {id}
                    </span>
                    <PersonBadge person={member} size={20} />
                  </span>
                  {member.host !== HOME && <span className="pb-meta block truncate">@{member.host}</span>}
                </span>
              </button>
            );
          })}
        </section>
      ))}
    </aside>
  );
}

/**
 * The app's main screen. Channels open, messages send, reactions count, voice channels can be joined and people have
 * their cards. Nothing leaves the page and there is no sound. In a narrow box it folds up as the app does.
 */
export function ChatScreen({ me = "inez", lively = false, className, label }: { me?: PersonId; /** Someone writes while you look. */ lively?: boolean; className?: string; label: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const [dockHeight, setDockHeight] = useState(54);
  const seen = useSeen(frame);
  const later = useLater();

  const [channelId, setChannelId] = useState<ChannelId>("general");
  const [all, setAll] = useState(FIRST_MESSAGES);
  const [unread, setUnread] = useState<ReadonlySet<ChannelId>>(new Set(["announcements", "crew", "maps"]));
  const [typing, setTyping] = useState<string>();
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
  const [drawer, setDrawer] = useState(false);
  // Until someone chooses, there is a member list where there is room for one.
  const [membersOpen, setMembersOpen] = useState<boolean>();
  const [card, setCard] = useState<{ id: PersonId; style: CSSProperties }>();
  const [voice, setVoice] = useState<{ id: VoiceId; status: "connecting" | "connected" }>();
  const [muted, setMuted] = useState(false);
  const [deafened, setDeafened] = useState(false);

  const mine = PEOPLE[me];
  const channel = CHANNELS.find((c) => c.id === channelId)!;
  const inCall = (id: VoiceId) => (voice?.id === id && voice.status === "connected" ? [...IN_VOICE[id], me] : IN_VOICE[id]);
  const speaker = useSpeaker(inCall("Boathouse").length, seen);

  const open = useRef(channelId);
  open.current = channelId;
  const add = (to: ChannelId, message: Message) => {
    setAll((now) => ({ ...now, [to]: [...now[to], message] }));
    if (open.current !== to) setUnread((now) => new Set(now).add(to));
  };

  // One message comes in while the screen is being looked at.
  const started = useRef(false);
  useEffect(() => {
    if (!lively || !seen || started.current) return;
    started.current = true;
    later(() => setTyping(INCOMING.from), 2200);
    later(() => {
      setTyping(undefined);
      add("general", newMessage({ ...INCOMING, at: clock() }));
    }, 4600);
  }, [lively, seen, later]);

  // The dock grows with a call in it, and the lists above it leave it the room.
  useLayoutEffect(() => setDockHeight(dock.current?.offsetHeight ?? 54), [voice]);

  useEffect(() => {
    if (!card && !drawer) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setCard(undefined);
      setDrawer(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [card, drawer]);

  const openChannel = (id: ChannelId) => {
    setChannelId(id);
    setDrawer(false);
    setUnread((now) => new Set([...now].filter((other) => other !== id)));
  };

  const join = (id: VoiceId) => {
    setVoice({ id, status: "connecting" });
    later(() => setVoice((now) => (now?.id === id ? { id, status: "connected" } : now)), 900);
  };

  /** The card opens beside what was pressed, inside the frame. */
  const openPerson = (id: PersonId, from: HTMLElement) => {
    const box = frame.current?.getBoundingClientRect();
    if (!box) return;
    const at = from.getBoundingClientRect();
    const right = at.right - box.left + 8;
    const left = right + 300 > box.width - 8 ? at.left - box.left - 308 : right;
    setCard({
      id,
      style: { left: Math.max(8, Math.min(left, box.width - 308)), top: Math.max(8, Math.min(at.top - box.top, box.height - 440)) },
    });
  };

  const roomForMembers = () => (frame.current?.clientWidth ?? 0) >= 1024;

  return (
    <AppFrame frameRef={frame} label={label} className={className} style={{ ["--dock-h" as string]: `${dockHeight}px` }}>
      <div className="relative flex h-full p-2 pl-0">
        <ServerRail connected={voice?.status === "connected"} />

        <div className="flex min-h-0 min-w-0 flex-1 gap-2 @max-3xl:pb-[calc(var(--dock-h)+8px)]">
          <aside
            aria-label="Channels"
            style={look.sidebar}
            className={`mb-[calc(var(--dock-h)+8px)] flex w-[288px] shrink-0 flex-col overflow-hidden rounded-lg ${drawer ? "@max-3xl:absolute @max-3xl:bottom-[calc(var(--dock-h)+16px)] @max-3xl:left-[80px] @max-3xl:top-2 @max-3xl:z-30 @max-3xl:mb-0 @max-3xl:max-w-[calc(100%-88px)] @max-3xl:shadow-modal" : "@max-3xl:hidden"}`}
          >
            <ServerBanner look={look} online={8}>
              <Still className="absolute bottom-3 right-3 grid size-7 place-items-center rounded-full bg-black/45 text-text">
                <ChevronDown size={16} />
              </Still>
            </ServerBanner>
            <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-1">
              {[{ name: "Voice Channels", channels: [] as TextChannel[] }, ...GROUPS].map((group) => {
                const isOpen = !folded.has(group.name);
                const toggle = () => setFolded((now) => (isOpen ? new Set(now).add(group.name) : new Set([...now].filter((n) => n !== group.name))));
                return (
                  <section key={group.name}>
                    <GroupLabel name={group.name} open={isOpen} onToggle={toggle} />
                    <div className="flex flex-col gap-px">
                      {group.name === "Voice Channels" &&
                        isOpen &&
                        VOICE.map((id) => (
                          <VoiceRow key={id} name={id} inCall={inCall(id)} connected={voice?.id === id && voice.status === "connected"} connecting={voice?.id === id && voice.status === "connecting"} speaking={id === "Boathouse" ? speaker : -1} muted={muted || deafened} me={me} onJoin={() => join(id)} />
                        ))}
                      {group.channels.map(({ id, locked }) => {
                        if (locked && !locked.includes(me)) return null;
                        const active = id === channelId;
                        const isUnread = unread.has(id);
                        if (!isOpen && !active && !isUnread) return null;
                        const Icon = locked ? Lock : Hash;
                        return (
                          <button
                            key={id}
                            type="button"
                            aria-current={active || undefined}
                            aria-label={`${id}${isUnread ? ", unread" : ""}`}
                            onClick={() => openChannel(id)}
                            className={`relative flex h-8 w-full cursor-pointer items-center gap-2 rounded-sm px-2.5 text-left text-sm transition-colors duration-(--motion-fast) hover:bg-surface-secondary ${active ? "bg-surface-tertiary font-semibold text-text" : isUnread ? "font-semibold text-text" : "font-medium text-text-tertiary hover:text-text-body"}`}
                          >
                            {isUnread && !active && <span aria-hidden="true" className="absolute -left-2 top-1/2 h-2 w-1 -translate-y-1/2 rounded-r bg-text" />}
                            <Icon size={16} aria-hidden="true" />
                            <span className="truncate">{id}</span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </aside>

          <section aria-label={`#${channelId}`} className="flex min-h-0 min-w-0 flex-1 flex-col rounded-lg bg-surface">
            <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border-secondary px-[18px] @max-md:gap-2 @max-md:px-3">
              <button type="button" aria-label={drawer ? "Hide channels" : "Show channels"} aria-expanded={drawer} onClick={() => setDrawer((v) => !v)} className="hidden h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-md text-text-tertiary transition-colors hover:bg-surface-secondary hover:text-text @max-3xl:grid">
                <Menu size={18} aria-hidden="true" />
              </button>
              {channel.locked ? <Lock size={18} aria-hidden="true" className="shrink-0 text-text-tertiary" /> : <Hash size={18} aria-hidden="true" className="shrink-0 text-text-tertiary" />}
              <p className="m-0 truncate text-xl font-semibold">{channelId}</p>
              <p className="m-0 min-w-0 flex-1 truncate text-sm text-text-tertiary @max-xl:hidden">{channel.topic}</p>
              <div className="ml-auto flex shrink-0 items-center gap-1">
                <span className="flex gap-1 @max-md:hidden">
                  <MuteIcon />
                  <PinIcon />
                </span>
                <HeaderSearch label={`#${channelId}`} className="@max-4xl:hidden" />
                <button
                  type="button"
                  aria-label="Member list"
                  aria-pressed={membersOpen}
                  title="Member list"
                  onClick={() => setMembersOpen((now) => !(now ?? roomForMembers()))}
                  className={`grid h-8 w-8 cursor-pointer place-items-center rounded-md transition-colors duration-(--motion-fast) hover:bg-surface-secondary hover:text-text ${membersOpen ? "bg-surface-secondary text-primary" : membersOpen === undefined ? "text-text-tertiary @5xl:bg-surface-secondary @5xl:text-primary" : "text-text-tertiary"}`}
                >
                  <Users size={17} aria-hidden="true" />
                </button>
              </div>
            </header>
            <Chat
              key={channelId}
              me={me}
              target={`#${channelId}`}
              messages={all[channelId]}
              typing={channelId === "general" ? typing : undefined}
              onSend={(text, replyTo) => add(channelId, newMessage({ from: me, at: clock(), text, replyTo }))}
              onReact={(id, face: Expression) => setAll((now) => ({ ...now, [channelId]: toggleReaction(now[channelId], id, face, me) }))}
              onPerson={openPerson}
            />
          </section>

          {membersOpen !== false && (
            <MemberList onPerson={openPerson} className={membersOpen ? "@max-5xl:absolute @max-5xl:inset-y-2 @max-5xl:right-2 @max-5xl:z-20 @max-5xl:shadow-modal" : "@max-5xl:hidden"} />
          )}
        </div>

        {/* Where the member list lies over its own button, pressing beside it closes it. */}
        {membersOpen && <div aria-hidden="true" onClick={() => setMembersOpen(false)} className="absolute inset-0 z-[15] bg-background/60 @5xl:hidden" />}
        {drawer && <div aria-hidden="true" onClick={() => setDrawer(false)} className="absolute inset-0 z-20 bg-background/60 @3xl:hidden" />}

        <div ref={dock} className="absolute bottom-2 left-2 z-10 w-[352px] max-w-[calc(100%-1rem)] rounded-lg bg-surface-secondary shadow-modal">
          {voice && (
            <div role="status" className="flex items-center gap-2.5 border-b border-border-secondary px-3 py-2.5">
              {voice.status === "connecting" ? <Loader2 size={18} className="shrink-0 animate-spin text-text-tertiary" aria-hidden="true" /> : <SignalHigh size={18} className="shrink-0 text-success" aria-hidden="true" />}
              <div className="min-w-0 flex-1 leading-tight">
                <p className={`m-0 text-sm font-bold ${voice.status === "connecting" ? "text-text-tertiary" : "text-success"}`}>{voice.status === "connecting" ? "Connecting…" : "Voice connected"}</p>
                <p className="m-0 truncate text-xs text-text-tertiary">{voice.id} / Tidepool</p>
              </div>
              <button type="button" aria-label="Leave voice channel" title="Disconnect" onClick={() => setVoice(undefined)} className={`${dockButton} text-text-tertiary`}>
                <PhoneOff size={16} />
              </button>
            </div>
          )}
          <div className="flex items-center gap-2.5 px-3 py-2.5">
            <button type="button" aria-label="Your profile" onClick={(e) => openPerson(me, e.currentTarget)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-md text-left">
              <Avatar src={mine.avatar} size={34} online inCall={voice?.status === "connected"} muted={muted || deafened} ringColor="var(--color-surface-secondary)" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-sm font-bold">{me}</span>
                <span className="pb-meta block truncate">{HOME}</span>
              </span>
            </button>
            <button type="button" aria-label="Mute microphone" aria-pressed={muted} title={muted ? "Unmute" : "Mute"} onClick={() => setMuted((v) => !v)} className={`${dockButton} ${muted ? "text-error-text" : "text-text-tertiary"}`}>
              {muted ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <button type="button" aria-label="Deafen" aria-pressed={deafened} title={deafened ? "Undeafen" : "Deafen"} onClick={() => setDeafened((v) => !v)} className={`${dockButton} ${deafened ? "text-error-text" : "text-text-tertiary"}`}>
              {deafened ? <HeadphoneOff size={16} /> : <Headphones size={16} />}
            </button>
            <Still className="grid h-8 w-8 shrink-0 place-items-center text-text-tertiary">
              <ArrowLeftRight size={16} />
            </Still>
            <Still className="grid h-8 w-8 shrink-0 place-items-center text-text-tertiary">
              <Settings size={16} />
            </Still>
          </div>
        </div>

        {card && (
          <>
            <div aria-hidden="true" onClick={() => setCard(undefined)} className="absolute inset-0 z-40" />
            <div className="absolute z-50" style={card.style}>
              <ProfileCard person={PEOPLE[card.id]} own={card.id === me} />
            </div>
          </>
        )}
      </div>
    </AppFrame>
  );
}
