import type { ReactNode } from "react";
import { CalendarDays, Globe, Users } from "lucide-react";
import { SpaceIcon } from "@pufferblow/spines";

import { HOME } from "./people";
import { NAME_STYLES, type BannerHeight, type ServerLook, type ServerLookChoice } from "./serverLook";

export const TIDEPOOL_LOOK: ServerLookChoice = { tone: "sky", tone2: "violet", banner_pattern: "school", banner_fill: "gradient", icon_style: "crop", icon_face: "happy", banner_line: "members", theme: "tinted" };

const HEIGHT: Record<BannerHeight, number> = { compact: 72, regular: 118, tall: 176 };

/** The top of the channel list. */
export function ServerBanner({ look, online, children }: { look: ServerLook; online: number; children?: ReactNode }) {
  const line = look.bannerLine === "address" ? HOME : look.bannerLine === "members" ? `${online} online` : "";
  const LineIcon = look.bannerLine === "members" ? Users : Globe;
  const fade = (percent: number) => `color-mix(in srgb, ${look.ground} ${percent}%, transparent)`;
  const shade =
    look.bannerHeight === "compact"
      ? `linear-gradient(to top, ${look.ground} 0, transparent 26px), linear-gradient(to right, ${fade(86)} 0, ${fade(66)} 45%, transparent 92%)`
      : `linear-gradient(to top, ${look.ground} 0, ${fade(70)} 46px, transparent 86px)`;
  return (
    <div className="relative shrink-0" style={{ height: HEIGHT[look.bannerHeight], background: `${shade}, ${look.banner("85% 30%")}` }}>
      <div className="absolute inset-x-3.5 bottom-3 pr-8">
        <p className="m-0 truncate text-xl leading-[1.2] text-text" style={NAME_STYLES[look.nameFont]}>
          Tidepool
        </p>
        {line && (
          <p className="m-0 mt-1 flex items-center gap-1 text-xs text-text-body">
            <LineIcon size={11} aria-hidden="true" className="shrink-0" />
            {line}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

/** The server introduced to someone who is not in it yet. */
export function ServerCard({ look, className }: { look: ServerLook; className?: string }) {
  return (
    <div className={`w-full overflow-hidden rounded-xl bg-surface-secondary ${className ?? ""}`}>
      <div className="h-[104px]" style={{ background: look.banner("80% 70%") }} />
      <div className="flex flex-col gap-3 px-4 pb-4">
        <div className="-mt-9 w-fit rounded-[24px] bg-surface-secondary p-1">
          <SpaceIcon id={HOME} name="Tidepool" look={look.icon} size={72} radius={20} />
        </div>
        <div className="flex flex-col gap-1">
          <p className="m-0 text-xl leading-[1.15] text-text" style={NAME_STYLES[look.nameFont]}>
            Tidepool
          </p>
          <span className="text-sm text-text-tertiary">{HOME}</span>
        </div>
        <p className="m-0 text-sm leading-normal text-text-body">A harbour town that chats on its own server.</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-tertiary">
          <span className="flex items-center gap-1.5">
            <Users size={13} aria-hidden="true" />8 online
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} aria-hidden="true" />
            Since December 2026
          </span>
        </div>
      </div>
    </div>
  );
}
