import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Forward, MoreHorizontal, Paperclip, PhoneIncoming, PhoneOutgoing, Reply, Send, Smile, SmilePlus, X } from "lucide-react";
import { Button, cn, Input, PUFF_FACES, PuffFace, puffReaction, Textarea, type Expression } from "@pufferblow/spines";

import { Avatar, nameStyle, PersonBadge, Still } from "./parts";
import { BOT, PEOPLE, type Person, type PersonId } from "./people";

export interface Message {
  id: string;
  from: PersonId | "bot";
  at: string;
  /** Understands **bold** and @names, as the app does. */
  text: string;
  code?: { lang: string; lines: ReactNode[]; after?: string };
  reactions?: Partial<Record<Expression, PersonId[]>>;
  replyTo?: string;
  /** A finished call, drawn as what happened and not as something said. */
  call?: { incoming: boolean; title: string; lasted: string };
}

let made = 0;
export const newMessage = (message: Omit<Message, "id">): Message => ({ ...message, id: `new-${++made}` });

/** Adds or takes back one person's reaction. */
export function toggleReaction(messages: Message[], id: string, face: Expression, who: PersonId): Message[] {
  return messages.map((message) => {
    if (message.id !== id) return message;
    const people = message.reactions?.[face] ?? [];
    return { ...message, reactions: { ...message.reactions, [face]: people.includes(who) ? people.filter((p) => p !== who) : [...people, who] } };
  });
}

function Text({ text, me }: { text: string; me: PersonId }) {
  return text.split(/(\*\*[^*]+\*\*|@[a-z]+)/g).map((part, i) => {
    if (part.startsWith("**") && part.length > 4) return <strong key={i} className="font-bold text-text">{part.slice(2, -2)}</strong>;
    const name = part.slice(1);
    if (part.startsWith("@") && Object.hasOwn(PEOPLE, name))
      return (
        <span key={i} className={`rounded-[5px] px-[5px] py-px font-semibold ${name === me ? "bg-text text-on-primary" : "bg-text/10 text-text"}`}>
          {part}
        </span>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function CodeBlock({ lang, lines }: { lang: string; lines: ReactNode[] }) {
  return (
    <div className="my-1 max-w-[min(100%,720px)] overflow-x-auto rounded-lg border border-border-secondary bg-background-secondary py-2.5 text-text-secondary">
      <span className="mb-1.5 block px-3 font-sans text-xs font-semibold uppercase tracking-wider text-text-muted">{lang}</span>
      <div className="pb-code flex w-max min-w-full">
        <span aria-hidden="true" className="pb-code-gutter shrink-0 whitespace-pre px-3">
          {lines.map((_, i) => i + 1).join("\n")}
        </span>
        <pre className="m-0 whitespace-pre pr-3 font-[inherit]">
          <code>
            {lines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && "\n"}
                {line}
              </Fragment>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

export function DayDivider({ children }: { children: string }) {
  return (
    <div className="mx-4 mb-1 mt-4 flex items-center gap-2">
      <span className="h-px flex-1 bg-border-secondary" />
      <span className="text-xs font-medium text-text-tertiary">{children}</span>
      <span className="h-px flex-1 bg-border-secondary" />
    </div>
  );
}

function Reactions({ message, me, onReact }: { message: Message; me: PersonId; onReact: (face: Expression) => void }) {
  const [pops, setPops] = useState<Partial<Record<Expression, number>>>({});
  const shown = PUFF_FACES.filter(({ face }) => message.reactions?.[face]?.length);
  if (shown.length === 0) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {shown.map(({ face, label }) => {
        const people = message.reactions![face]!;
        const mine = people.includes(me);
        return (
          <button
            key={face}
            type="button"
            aria-pressed={mine}
            aria-label={`${label} reaction, ${people.length}`}
            onClick={() => {
              if (!mine) setPops((p) => ({ ...p, [face]: (p[face] ?? 0) + 1 }));
              onReact(face);
            }}
            className={`flex h-7 cursor-pointer items-center gap-1.5 rounded-pill pointer-coarse:h-8 pl-1.5 pr-2.5 text-xs font-semibold transition-colors duration-(--motion-fast) ${mine ? "bg-text text-on-primary" : "bg-surface-secondary text-text-body shadow-[inset_0_0_0_1px_rgba(242,242,242,0.08)] hover:bg-surface-tertiary"}`}
          >
            <PuffFace reaction={puffReaction(face)} size={18} pop={pops[face] ?? 0} />
            {people.length}
          </button>
        );
      })}
    </div>
  );
}

const tool = "grid h-8 w-8 place-items-center rounded-md text-text-tertiary";
const liveTool = `${tool} cursor-pointer transition-colors duration-(--motion-fast) hover:bg-active hover:text-text`;

type OpenPerson = (id: PersonId, from: HTMLElement) => void;

function MessageRow({ message, original, grouped, me, people, marked, onReact, onReply, onPerson }: { message: Message; original?: Message; grouped: boolean; me: PersonId; people: Record<PersonId, Person>; marked: boolean; onReact?: (id: string, face: Expression) => void; onReply?: (id: string) => void; onPerson?: OpenPerson }) {
  if (message.call) {
    const Icon = message.call.incoming ? PhoneIncoming : PhoneOutgoing;
    return (
      <div className="mx-4 my-1.5 flex items-center gap-3 rounded-lg px-1 py-1.5">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-secondary text-text-tertiary">
          <Icon size={18} />
        </span>
        <div className="min-w-0 flex-1 leading-snug">
          <p className="m-0 text-sm text-text-secondary">{message.call.title}</p>
          <p className="m-0 text-xs text-text-muted">{message.call.lasted}</p>
        </div>
        <time className="shrink-0 text-xs text-text-muted">{message.at}</time>
      </div>
    );
  }

  const bot = message.from === "bot";
  const author = message.from === "bot" ? undefined : people[message.from];
  const forMe = message.from !== me && (message.text.includes(`@${me}`) || original?.from === me);
  const open = author && onPerson ? (e: { currentTarget: HTMLElement }) => onPerson(message.from as PersonId, e.currentTarget) : undefined;
  const answered = original && original.from !== "bot" ? people[original.from] : undefined;
  const face = author ? <Avatar src={author.avatar} size={40} frame={author.look.ringSmall} /> : <Avatar src={BOT.avatar} size={40} />;

  return (
    <article
      aria-label={`${author?.name ?? BOT.name} at ${message.at}`}
      className={cn(
        "group relative flex flex-wrap gap-x-[14px] gap-y-0.5 px-4 hover:bg-text/[0.03]",
        grouped ? "py-px" : "mt-[14px] py-[3px] first:mt-0",
        forMe && "bg-text/[0.035] shadow-[inset_3px_0_0_var(--color-text)] hover:bg-text/[0.06]",
        marked && "bg-text/[0.06]",
      )}
    >
      {original && answered && (
        <div className="flex h-[22px] basis-full items-center gap-3 overflow-hidden">
          <span className="relative h-[22px] w-10 shrink-0" aria-hidden="true">
            <span className="absolute -bottom-1 left-[19px] top-[11px] w-[29px] rounded-tl-[7px] border-l-2 border-t-2 border-border" />
          </span>
          <span className="flex min-w-0 items-center gap-1.5 text-sm text-text-tertiary">
            <Avatar src={answered.avatar} size={16} />
            <span className="shrink-0 font-semibold" style={{ color: answered.colour }}>
              {answered.name}
            </span>
            <span className="truncate">{original.text.replaceAll("**", "")}</span>
          </span>
        </div>
      )}
      <div className="w-10 shrink-0">
        {grouped ? (
          <time className="-mx-2 block whitespace-nowrap pt-[3px] text-center text-xs text-text-muted opacity-0 group-hover:opacity-100">{message.at}</time>
        ) : open ? (
          <button type="button" onClick={open} aria-label={`View ${author!.name}'s profile`} className="block cursor-pointer rounded-full">
            {face}
          </button>
        ) : (
          face
        )}
      </div>
      <div className="min-w-0 flex-1">
        {!grouped && (
          <header className="flex flex-wrap items-baseline gap-2">
            {bot ? (
              <>
                <span className="pb-username">{BOT.name}</span>
                <span className="shrink-0 self-center rounded-sm bg-text/10 px-1.5 py-px text-xs font-semibold leading-4 text-text-secondary">Bot</span>
              </>
            ) : open ? (
              <button type="button" onClick={open} className="pb-username cursor-pointer text-left hover:underline" style={nameStyle(author!)}>
                {author!.name}
              </button>
            ) : (
              <span className="pb-username" style={nameStyle(author!)}>
                {author!.name}
              </span>
            )}
            {author && <PersonBadge person={author} size={16} />}
            <time className="pb-timestamp">{message.at}</time>
          </header>
        )}
        <div className="whitespace-pre-wrap break-words text-base leading-normal text-text-body">
          <Text text={message.text} me={me} />
          {message.code && <CodeBlock lang={message.code.lang} lines={message.code.lines} />}
          {message.code?.after}
        </div>
        {onReact && <Reactions message={message} me={me} onReact={(reaction) => onReact(message.id, reaction)} />}
      </div>

      {onReact && (
        <div className="absolute -top-4 right-4 z-10 hidden items-center gap-0.5 rounded-lg border border-border-secondary bg-surface-secondary p-0.5 shadow-popover group-focus-within:flex group-hover:flex pointer-coarse:!hidden">
          {PUFF_FACES.slice(0, 3).map(({ face: reaction, label }) => (
            <button key={reaction} type="button" title={label} aria-label={`${label} reaction`} aria-pressed={message.reactions?.[reaction]?.includes(me) ?? false} onClick={() => onReact(message.id, reaction)} className={liveTool}>
              <PuffFace reaction={puffReaction(reaction)} size={20} />
            </button>
          ))}
          <Still className={tool}>
            <SmilePlus size={16} />
          </Still>
          <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border-secondary" />
          {onReply && (
            <button type="button" title="Reply" aria-label="Reply" onClick={() => onReply(message.id)} className={liveTool}>
              <Reply size={16} />
            </button>
          )}
          <Still className={tool}>
            <Forward size={16} />
          </Still>
          <Still className={tool}>
            <MoreHorizontal size={16} />
          </Still>
        </div>
      )}
    </article>
  );
}

/** What the bot on this page offers. The code beside it is the whole of it. */
const TIDE = { name: "tide", option: "day", description: "When is the next low tide?" };

function CommandForm({ onRun, onClose }: { onRun: (day: string) => void; onClose: () => void }) {
  const [day, setDay] = useState("");
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  // On a touch screen this would bring up the keyboard, over the button to press.
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) field.current?.focus({ preventScroll: true });
  }, []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onRun(day.trim() || "today");
  };
  return (
    <form onSubmit={submit} onKeyDown={(e) => e.key === "Escape" && onClose()} aria-label={`/${TIDE.name}`} className="flex flex-col gap-3 rounded-lg bg-surface-secondary p-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 pl-1">
          <p className="m-0 flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-semibold text-text">/{TIDE.name}</span>
            <span className="text-text-tertiary">{BOT.name}</span>
          </p>
          <p className="m-0 mt-0.5 text-sm text-text-tertiary">{TIDE.description}</p>
        </div>
        <button type="button" aria-label="Cancel command" onClick={onClose} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-text-tertiary transition-colors hover:bg-surface-tertiary hover:text-text">
          <X size={16} />
        </button>
      </div>
      <div className="flex flex-wrap items-start gap-3 p-1">
        <div className="flex min-w-40 max-w-xl flex-[2_1_16rem] flex-col gap-1">
          <label htmlFor={id} className="text-sm text-text-tertiary">
            {TIDE.option}
            <span className="text-text-muted"> (optional)</span>
          </label>
          <Input ref={field} id={id} value={day} maxLength={24} autoComplete="off" onChange={(e) => setDay(e.target.value)} className="h-10 bg-surface" />
        </div>
        <Button type="submit" className="mt-6 h-10">
          Run
        </Button>
      </div>
    </form>
  );
}

function Typing({ name }: { name?: string }) {
  return (
    <p aria-live="polite" className="absolute left-2 right-2 top-full m-0 flex h-3.5 items-center gap-1.5 text-xs leading-none text-text-muted">
      {name && (
        <>
          <span aria-hidden="true" className="flex h-4 shrink-0 items-end gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="pb-anim-rise rounded-full shadow-[inset_0_0_0_1.5px_var(--color-text-body)]" style={{ width: 5 + i * 1.5, height: 5 + i * 1.5, animationDelay: `${i * 160}ms` }} />
            ))}
          </span>
          <span>
            <b className="font-semibold text-text-body">{name}</b> is typing…
          </span>
        </>
      )}
    </p>
  );
}

export interface ChatProps {
  me: PersonId;
  /** Where this is, as the message field says it: `#general` or `@theo`. */
  target: string;
  messages: Message[];
  onSend: (text: string, replyTo?: string) => void;
  onReact?: (id: string, face: Expression) => void;
  onPerson?: OpenPerson;
  /** Runs the bot's command. Without it, a slash is only a slash. */
  onCommand?: (day: string) => void;
  people?: Record<PersonId, Person>;
  /** What stands above the first message. */
  intro?: ReactNode;
  day?: string;
  typing?: string;
  /** What is in the message field to begin with. */
  draft?: string;
}

/** The messages and the field under them, wherever a conversation is. */
export function Chat({ me, target, messages, onSend, onReact, onPerson, onCommand, people = PEOPLE, intro, day, typing, draft = "" }: ChatProps) {
  const [text, setText] = useState(draft);
  const [replyId, setReplyId] = useState<string>();
  const [running, setRunning] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const reply = messages.find((m) => m.id === replyId);
  const replyTo = reply && reply.from !== "bot" ? people[reply.from] : undefined;

  // The newest message stays in sight. Only this list scrolls, never the page around it.
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages.length, target]);

  const offering = !!onCommand && !running && /^\/\S*$/.test(text) && TIDE.name.startsWith(text.slice(1));
  const pickCommand = () => {
    setText("");
    setRunning(true);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (offering) return pickCommand();
    if (!text.trim()) return;
    onSend(text.trim(), replyId);
    setText("");
    setReplyId(undefined);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      setReplyId(undefined);
      if (offering) setText("");
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <>
      <div ref={list} tabIndex={0} role="log" aria-label={`Messages in ${target}`} className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2.5 outline-none">
        <div className="mt-auto">
          {intro}
          {day && <DayDivider>{day}</DayDivider>}
          {messages.map((message, i) => {
            const before = messages[i - 1];
            return (
              <MessageRow
                key={message.id}
                message={message}
                original={messages.find((m) => m.id === message.replyTo)}
                grouped={!!before && !before.call && before.from === message.from && before.at === message.at && !message.replyTo}
                me={me}
                people={people}
                marked={message.id === replyId}
                onReact={onReact}
                onReply={message.from === "bot" ? undefined : (id) => {
                  setReplyId(id);
                  field.current?.focus({ preventScroll: true });
                }}
                onPerson={onPerson}
              />
            );
          })}
        </div>
      </div>

      <div className="relative mx-3.5 mb-3.5 shrink-0">
        {offering && (
          <div className="absolute bottom-full left-0 right-0 z-20 mb-2 rounded-lg bg-surface-tertiary p-1.5 shadow-popover">
            <button type="button" onClick={pickCommand} className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg bg-text/10 px-2.5 py-1.5 text-left text-sm text-text">
              <Avatar src={BOT.avatar} size={24} />
              <span className="flex min-w-0 flex-1 items-baseline gap-2">
                <span className="shrink-0 font-medium">/{TIDE.name}</span>
                <span className="shrink-0 text-xs text-text-muted">{TIDE.option}</span>
                <span className="min-w-0 truncate text-text-tertiary">{TIDE.description}</span>
              </span>
              <span className="shrink-0 text-xs text-text-muted">{BOT.name}</span>
            </button>
          </div>
        )}
        {running ? (
          <CommandForm
            onClose={() => setRunning(false)}
            onRun={(value) => {
              setRunning(false);
              onCommand?.(value);
            }}
          />
        ) : (
          <form onSubmit={submit} className="rounded-lg bg-surface-secondary text-text-tertiary">
            {reply && replyTo && (
              <div className="flex items-center gap-3 border-b border-border-secondary py-2 pl-3 pr-2 text-sm leading-5">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center text-text-muted">
                  <Reply size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    Replying to{" "}
                    <span className="font-semibold" style={{ color: replyTo.colour }}>
                      {replyTo.name}
                    </span>
                  </span>
                  <span className="block truncate text-text-body">{reply.text.replaceAll("**", "")}</span>
                </span>
                <button type="button" aria-label="Cancel reply" onClick={() => setReplyId(undefined)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md transition-colors hover:bg-surface-tertiary hover:text-text">
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="flex items-end gap-3 py-1.75 pl-3 pr-2">
              <Still className="mb-0.75 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-tertiary">
                <Paperclip size={15} />
              </Still>
              <Textarea
                variant="plain"
                ref={field}
                rows={1}
                value={text}
                maxLength={300}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={`Message ${target}`}
                aria-label={`Message ${target}`}
                className="min-w-0 flex-1 resize-none overflow-hidden bg-transparent py-2 text-sm leading-5 text-text outline-none placeholder:truncate placeholder:text-text-tertiary"
              />
              <Still className="grid h-9 w-9 shrink-0 place-items-center @max-md:hidden">
                <Smile size={18} />
              </Still>
              <button type="submit" aria-label="Send message" disabled={!text.trim()} className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-md bg-primary text-on-primary transition-[background-color,color,transform] active:scale-95 disabled:cursor-default disabled:bg-transparent disabled:text-text-muted">
                <Send size={16} />
              </button>
            </div>
          </form>
        )}
        <Typing name={typing} />
      </div>
    </>
  );
}
