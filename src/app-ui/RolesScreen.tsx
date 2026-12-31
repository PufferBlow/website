import { ChevronRight, Plus, Users } from "lucide-react";
import { RoleBadge } from "@pufferblow/spines";

import { AppFrame, Avatar, Still } from "./parts";
import { PEOPLE, ROLES, type PersonId, type Role } from "./people";

const ROWS: { role: Role; note: string; people: PersonId[] }[] = [
  { role: ROLES.owner, note: "Can do everything.", people: ["maya"] },
  { role: ROLES.moderator, note: "Can pin messages, delete messages and 9 more.", people: [] },
  { role: ROLES.watch, note: "Can pin messages, time people out and 2 more.", people: ["theo"] },
  { role: ROLES.mapmaker, note: "A title and a badge. Nothing extra allowed.", people: ["inez"] },
  { role: ROLES.radio, note: "A title and a badge. Nothing extra allowed.", people: ["priya", "wren"] },
];

function Words({ title, note }: { title: string; note: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="truncate text-base font-semibold text-text">{title}</span>
      <span className="text-sm text-text-tertiary">{note}</span>
    </span>
  );
}

/** Control panel, Roles: every role on a line of its own, saying what it lets people do. */
export function RolesScreen() {
  return (
    <AppFrame label="The Roles screen of the control panel">
      <div className="flex flex-col gap-6 bg-surface px-3 py-[22px] @xl:px-5 @xl:py-8 text-text-tertiary @2xl:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <p className="pb-display m-0">Roles</p>
            <p className="m-0 text-sm">Give people a title, a badge, or a hand in running the server.</p>
          </div>
          <Still className="pb-button-primary flex h-10 items-center gap-2 !rounded-md !px-[18px]">
            <Plus size={16} />
            New role
          </Still>
        </div>

        <div className="flex items-center gap-[18px] rounded-lg bg-background-secondary px-4 py-3.5 @xl:px-6 @xl:py-[22px]">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-tertiary text-text">
            <Users size={20} />
          </span>
          <Words title="Everyone" note="What all 7 members can do, before any role is added." />
          <ChevronRight size={20} aria-hidden="true" className="shrink-0" />
        </div>

        <div className="flex flex-col gap-3">
          <p className="pb-title m-0">Your roles</p>
          <ul className="m-0 flex list-none flex-col rounded-lg bg-background-secondary p-2">
            {ROWS.map(({ role, note, people }) => (
              <li key={role.name} className="flex items-center gap-[18px] px-2 py-2.5 @xl:px-4 @xl:py-[18px]">
                <RoleBadge badge={role.badge} size={44} />
                <Words title={role.name} note={note} />
                <span aria-hidden="true" className="flex shrink-0 pl-2 @max-2xl:hidden">
                  {people.map((id) => (
                    <Avatar key={id} src={PEOPLE[id].avatar} size={28} className="-ml-2 !shadow-[0_0_0_2px_var(--color-background-secondary)]" />
                  ))}
                </span>
                <span className="min-w-[88px] shrink-0 text-right text-sm @max-xl:sr-only">
                  {people.length} {people.length === 1 ? "member" : "members"}
                </span>
                <ChevronRight size={20} aria-hidden="true" className="shrink-0" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppFrame>
  );
}
