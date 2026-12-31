import { ExternalLink, MessageCircle, MoreHorizontal, Pencil } from "lucide-react";
import { AvatarFrame, badgeColour, CardEffect, RoleTag } from "@pufferblow/spines";

import { Still } from "./parts";
import type { Person } from "./people";

const AVATAR = 84;
const BANNER = 108;

/** The card that opens from someone's name, in the look they chose. */
export function ProfileCard({ person, own = false }: { person: Person; own?: boolean }) {
  const { look, about, role, name, host } = person;
  const handle = `${name}@${host}`;
  const Icon = own ? Pencil : MessageCircle;
  return (
    <article aria-label={`${name}'s profile`} className="pb-app relative w-[300px] max-w-full rounded-xl text-text shadow-modal" style={{ background: look.cardBackground }}>
      <div className="relative overflow-hidden rounded-xl">
        <CardEffect effect={look.settings.card_effect} colour={look.hex} colour2={look.hex2} centre={{ x: 16 + AVATAR / 2, y: BANNER }} />
        <div className="relative" style={{ height: BANNER, background: look.banner }} />
        <div className="relative flex flex-col gap-3.5 px-4 pb-4">
          <div className="pb-puffs relative block shrink-0 rounded-full" style={{ width: AVATAR, height: AVATAR, marginTop: -AVATAR / 2 }}>
            <AvatarFrame frame={look.settings.frame} colour={look.hex} colour2={look.hex2} outline={look.cardTop} />
            <span className="relative block size-full rounded-full" style={{ background: look.cardTop, boxShadow: look.ring }}>
              <img src={person.avatar} alt="" draggable={false} className="block size-full rounded-full object-cover" />
            </span>
            <span role="img" aria-label="Online" className="absolute bottom-0 right-0 size-[17px] rounded-full bg-[#f2f2f2]" style={{ boxShadow: `0 0 0 4px ${look.cardTop}` }} />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="m-0 max-w-full self-start text-text" style={{ font: look.nameStyle.font.replace(/\d+px/, "22px"), letterSpacing: look.nameStyle.letterSpacing, textTransform: look.nameStyle.textTransform, ...look.namePaint }}>
              {name}
            </p>
            <p className="m-0 text-sm text-text-tertiary">{handle}</p>
          </div>
          {about && (
            <div className="flex flex-col gap-1.5">
              <p className="pb-section-label m-0">About me</p>
              <p className="m-0 text-sm leading-normal text-text-body">{about}</p>
            </div>
          )}
          {look.settings.links.map((link) => (
            // The address is made up, so it is not a link here.
            <p key={link.url} className="m-0 flex min-w-0 items-center gap-2 text-sm">
              <ExternalLink size={14} aria-hidden="true" className="shrink-0 text-text-tertiary" />
              <span className="truncate">{link.label}</span>
              <span className="ml-auto shrink-0 text-xs text-text-tertiary">{new URL(link.url).host}</span>
            </p>
          ))}
          {role && (
            <div className="flex">
              <RoleTag name={role.name} colour={badgeColour(role.badge)} badge={role.badge} />
            </div>
          )}
          <p className="m-0 text-xs text-text-tertiary">Member since December 2026</p>
          <div className="flex gap-2">
            <Still className="pb-label-button flex h-9 flex-1 items-center justify-center gap-2 rounded-sm px-4 text-on-primary" style={{ background: look.buttonColour }}>
              <Icon size={15} />
              {own ? "Edit profile" : "Message"}
            </Still>
            <Still className="grid size-9 shrink-0 place-items-center rounded-sm bg-text/10 text-text-body">
              <MoreHorizontal size={16} />
            </Still>
          </div>
        </div>
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_var(--color-border-secondary)]" />
    </article>
  );
}
