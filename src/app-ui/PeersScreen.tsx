import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button, defaultBannerCss, SpaceIcon, Switch } from "@pufferblow/spines";

import { AppFrame, Still } from "./parts";

const STATUSES = ["federating", "pending", "limited", "blocked"] as const;
type Status = (typeof STATUSES)[number];
const LOOK: Record<Status, { label: string; colour: string; tint: string }> = {
  federating: { label: "Federating", colour: "#9fd487", tint: "rgba(159,212,135,.14)" },
  pending: { label: "Pending", colour: "#e6c15c", tint: "rgba(230,193,92,.14)" },
  limited: { label: "Limited", colour: "#9a9a9a", tint: "rgba(154,154,154,.14)" },
  blocked: { label: "Blocked", colour: "#e2654f", tint: "rgba(226,101,79,.14)" },
};

const MODES = {
  open: { label: "Open", help: "Any instance can federate unless you block it." },
  allowlist: { label: "Allowlist", help: "Only instances you approve can federate. New ones wait in Pending." },
  closed: { label: "Closed", help: "No federation. Members only see this instance." },
};
type Mode = keyof typeof MODES;

const POLICIES = [
  { key: "media", name: "Media", help: "Show pictures and files from this instance" },
  { key: "voice", name: "Cross-instance voice", help: "Its users can join your voice rooms (recorded; not enforced yet)" },
  { key: "discover", name: "Show in Discover", help: "List its public spaces for your members (recorded; not enforced yet)" },
] as const;

interface Peer {
  host: string;
  status: Status;
  known: string;
  active: string;
  latency: string;
  delivery: string;
  policy: Record<(typeof POLICIES)[number]["key"], boolean>;
}
const ALL_ON = { media: true, voice: true, discover: true };
const PEERS: Peer[] = [
  { host: "kelp.example", status: "federating", known: "pufferblow 0.0.1-beta · 2 users", active: "28 s ago", latency: "73 ms", delivery: "30 s ago", policy: ALL_ON },
  { host: "spamreef.example", status: "blocked", known: "Software not known. Use Check now.", active: "Never", latency: "–", delivery: "–", policy: ALL_ON },
];

const COLUMNS = "grid-cols-[minmax(0,1fr)_70px_110px_104px_14px] @max-xl:grid-cols-[minmax(0,1fr)_auto] @max-xl:gap-2";

/** Control panel, Peers: which servers this one talks to, and the rules for each. */
export function PeersScreen() {
  const [mode, setMode] = useState<Mode>("allowlist");
  const [peers, setPeers] = useState(PEERS);
  const [filter, setFilter] = useState<Status>();
  const [picked, setPicked] = useState(PEERS[0]!.host);
  const rows = peers.filter((p) => !filter || p.status === filter);
  const peer = rows.find((p) => p.host === picked) ?? rows[0];
  const change = (host: string, what: Partial<Peer>) => setPeers((now) => now.map((p) => (p.host === host ? { ...p, ...what } : p)));
  const locked = peer?.status === "blocked" || peer?.status === "pending";

  return (
    <AppFrame label="The Peers screen of the control panel">
      <div className="bg-surface px-3 py-[22px] @xl:px-5 @2xl:px-6">
        <p className="pb-display m-0">Peers</p>
        <p className="m-0 mb-4 mt-1 text-sm text-text-tertiary">The instances this one federates with, and the rules for each.</p>
        <div className="grid items-start gap-3 @4xl:grid-cols-[minmax(0,1fr)_280px]">
          <div className="flex min-w-0 flex-col gap-4 rounded-lg bg-background-secondary p-3 @xl:p-4">
            <div className="grid grid-cols-2 gap-2 @xl:grid-cols-4">
              {STATUSES.map((status) => (
                <button key={status} type="button" aria-pressed={filter === status} onClick={() => setFilter(filter === status ? undefined : status)} className={`flex cursor-pointer flex-col gap-3 rounded-lg p-3.5 @max-xl:flex-row @max-xl:items-center @max-xl:justify-between @max-xl:px-3 @max-xl:py-2 text-left transition-colors duration-(--motion-fast) hover:bg-surface-tertiary ${filter === status ? "bg-surface-tertiary" : "bg-surface-secondary"}`}>
                  <span className="pb-section-label flex items-center gap-[7px]">
                    <span className="size-[7px] rounded-full" style={{ background: LOOK[status].colour }} />
                    {LOOK[status].label}
                  </span>
                  <span className="pb-data-figure">{peers.filter((p) => p.status === status).length}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3.5 rounded-lg bg-surface-secondary px-3 py-2.5">
              <span className="pb-section-label">Mode</span>
              <div role="group" aria-label="Federation mode" className="flex gap-1 rounded-md bg-surface p-1">
                {(Object.keys(MODES) as Mode[]).map((id) => (
                  <button key={id} type="button" aria-pressed={id === mode} onClick={() => setMode(id)} className={`h-7 cursor-pointer pointer-coarse:h-9 rounded-[7px] px-3 text-sm font-semibold ${id === mode ? "bg-surface-tertiary text-text" : "text-text-muted hover:text-text"}`}>
                    {MODES[id].label}
                  </button>
                ))}
              </div>
              <span className="min-w-40 flex-1 text-xs leading-snug text-text-tertiary">{MODES[mode].help}</span>
            </div>

            <Still className="flex gap-2 text-sm">
              <span className="flex h-10 min-w-0 flex-1 items-center rounded-md bg-surface-secondary px-3.5 text-text-muted">
                <span className="truncate">Add an instance, like mesh.garden</span>
              </span>
              <span className="pb-label-button flex h-10 items-center rounded-md bg-surface px-[18px] text-text-faint">Add peer</span>
            </Still>

            <div>
              <div className={`pb-section-label grid ${COLUMNS} items-center gap-3 border-b border-border-secondary px-2.5 pb-2`}>
                <span>{filter ? LOOK[filter].label : `Instances · ${rows.length}`}</span>
                <span className="text-right @max-xl:hidden">Follows</span>
                <span className="@max-xl:hidden">Last activity</span>
                <span className="@max-xl:hidden">Status</span>
              </div>
              <ul className="m-0 flex list-none flex-col gap-0.5 p-0 pt-1.5">
                {rows.map((p) => (
                  <li key={p.host}>
                    <button type="button" aria-pressed={peer?.host === p.host} onClick={() => setPicked(p.host)} className={`grid h-[50px] w-full cursor-pointer ${COLUMNS} items-center gap-3 rounded-md px-2.5 text-left text-sm text-text-body transition-colors duration-(--motion-fast) hover:bg-surface-secondary ${peer?.host === p.host ? "bg-surface-tertiary" : ""}`}>
                      <span className="flex min-w-0 items-center gap-3">
                        <SpaceIcon id={p.host} name={p.host} size={34} />
                        <span className="truncate font-semibold text-text">{p.host}</span>
                      </span>
                      <span className="text-right tabular-nums @max-xl:hidden">0</span>
                      <span className="@max-xl:hidden">{p.active}</span>
                      <span className="flex items-center gap-[7px] font-semibold">
                        <span className="size-2 rounded-full" style={{ background: LOOK[p.status].colour }} />
                        {LOOK[p.status].label}
                      </span>
                      <ChevronRight size={14} aria-hidden="true" className="text-text-faint @max-xl:hidden" />
                    </button>
                  </li>
                ))}
              </ul>
              {rows.length === 0 && <p className="m-0 py-8 text-center text-sm text-text-tertiary">No instance has that status.</p>}
            </div>
          </div>

          {peer && (
            <div className="flex flex-col overflow-hidden rounded-lg bg-background-secondary">
              <div className="h-[88px] shrink-0" style={{ background: defaultBannerCss(peer.host) }} />
              <div className="flex flex-col gap-3.5 px-4 pb-4">
                <span className="relative -mt-7 w-fit rounded-[30%] shadow-[0_0_0_4px_var(--color-background-secondary)]">
                  <SpaceIcon id={peer.host} name={peer.host} size={56} />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="pb-title">{peer.host}</span>
                  <span className="pb-meta">{peer.known}</span>
                </div>
                <span className="inline-flex h-6 w-fit items-center gap-1.5 rounded-pill px-2.5 text-xs font-semibold" style={{ color: LOOK[peer.status].colour, background: LOOK[peer.status].tint }}>
                  <span className="size-1.5 rounded-full" style={{ background: LOOK[peer.status].colour }} />
                  {LOOK[peer.status].label}
                </span>
                <span className="h-px bg-border-secondary" />
                <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-3.5">
                  {[
                    ["Follows", "0"],
                    ["Last activity", peer.active],
                    ["Latency", peer.latency],
                    ["Last delivery", peer.delivery],
                  ].map(([name, value]) => (
                    <div key={name} className="flex flex-col gap-1">
                      <dt className="pb-meta">{name}</dt>
                      <dd className="m-0 text-base font-semibold tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
                <span className="h-px bg-border-secondary" />
                <span className="pb-section-label">Policy for this instance</span>
                {POLICIES.map(({ key, name, help }) => (
                  <div key={key} className="grid grid-cols-[minmax(0,1fr)_36px] items-center gap-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold">{name}</span>
                      <span className="pb-meta leading-snug">{help}</span>
                    </div>
                    <Switch aria-label={name} checked={peer.policy[key]} disabled={locked} onCheckedChange={(on) => change(peer.host, { policy: { ...peer.policy, [key]: on } })} />
                  </div>
                ))}
                <div className="flex gap-2">
                  {peer.status !== "federating" && (
                    <Button variant="secondary" className="flex-1" onClick={() => change(peer.host, { status: "federating" })}>
                      Accept
                    </Button>
                  )}
                  {peer.status !== "limited" && peer.status !== "blocked" && (
                    <Button variant="secondary" className="flex-1" onClick={() => change(peer.host, { status: "limited" })}>
                      Limit
                    </Button>
                  )}
                  {peer.status !== "blocked" && (
                    <Button variant="danger" className="flex-1" onClick={() => change(peer.host, { status: "blocked" })}>
                      Block
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppFrame>
  );
}
