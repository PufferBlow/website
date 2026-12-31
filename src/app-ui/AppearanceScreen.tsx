import { useState, type CSSProperties, type ReactNode } from "react";
import { Hash, ImagePlus, Shuffle, Volume2 } from "lucide-react";
import { Button, EXPRESSIONS, Label, NAME_FONTS, RadioGroup, RadioGroupItem, SpaceIcon, TONE_HEX, TONES, type Expression, type Tone } from "@pufferblow/spines";

import { AppFrame, Still } from "./parts";
import { HOME } from "./people";
import { ServerBanner, ServerCard, TIDEPOOL_LOOK } from "./ServerCard";
import { BANNER_HEIGHTS, BANNER_LINES, ICON_STYLE_CHOICES, NAME_STYLES, randomLook, SERVER_BANNER_CHOICES, serverLookOf, THEMES, type BannerFill, type ServerLook, type ServerLookChoice } from "./serverLook";

const PICKED = "aria-pressed:shadow-[0_0_0_2px_var(--color-background-secondary),0_0_0_4px_var(--color-text)]";
/** Left out in a narrow box. There the screen is as tall as what is in it, so that it does not catch the page's scrolling. */
const FOLDED = "@max-xl:hidden";
const FILLS: ReadonlyArray<{ value: BannerFill; label: string }> = [
  { value: "solid", label: "One colour" },
  { value: "gradient", label: "Two colours" },
];
const FACE_LABELS: Record<Expression, string> = { default: "Puffer", happy: "Happy", wink: "Wink", sleepy: "Sleepy", surprised: "Surprised", grumpy: "Grumpy" };

function Panel({ title, action, className = "", children }: { title: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`rounded-lg bg-background-secondary p-4 @xl:p-5 ${className}`}>
      <div className="mb-4 flex min-h-8 items-start justify-between gap-4">
        <p className="pb-title m-0">{title}</p>
        {action}
      </div>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  );
}

function Group({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={`flex min-w-0 flex-col gap-2.5 ${className}`}>
      <span className="pb-section-label text-text-tertiary">{label}</span>
      {children}
    </div>
  );
}

function Swatches({ label, value, onChange }: { label: string; value: Tone; onChange: (tone: Tone) => void }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {TONES.map((tone) => (
        <button
          key={tone}
          type="button"
          aria-label={`${label}: ${tone}`}
          aria-pressed={value === tone}
          title={tone}
          onClick={() => onChange(tone)}
          className="size-[30px] cursor-pointer rounded-full transition-shadow aria-pressed:shadow-[0_0_0_3px_var(--color-background-secondary),0_0_0_5px_var(--color-text)]"
          style={{ background: TONE_HEX[tone] }}
        />
      ))}
    </div>
  );
}

function ChoiceRow<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: readonly { value: T; label: string }[] }) {
  return (
    <RadioGroup aria-label={label} value={value} onValueChange={(next) => onChange(next as T)} className="flex gap-2">
      {options.map((option) => (
        <Label
          key={option.value}
          className={`flex h-10 flex-1 cursor-pointer items-center justify-center rounded-md border text-center text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus ${value === option.value ? "border-text-tertiary bg-active text-text" : "border-border text-text-secondary hover:border-border-secondary"}`}
        >
          <RadioGroupItem value={option.value} className="sr-only" />
          {option.label}
        </Label>
      ))}
    </RadioGroup>
  );
}

function UploadRow({ wide }: { wide?: boolean }) {
  return (
    <Still className="flex items-center gap-4 @max-xl:hidden">
      <span className={`grid shrink-0 place-items-center bg-surface-tertiary text-text-muted ${wide ? "h-16 w-44 rounded-md " : "size-18 rounded-full"}`}>
        <span className="flex flex-col items-center gap-1 text-xs">
          <ImagePlus size={18} />
          Default
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <span className="pb-label-button flex h-8 items-center rounded-sm bg-surface-secondary px-3 text-text">Upload picture</span>
        <span className="text-xs text-text-muted">PNG, JPG, WebP, AVIF or an animated GIF, up to 15 MB. It takes the place of the {wide ? "pattern" : "drawn icon"}.</span>
      </span>
    </Still>
  );
}

function SidebarPreview({ look }: { look: ServerLook }) {
  const row = "flex h-8 items-center gap-2 rounded-sm px-2.5 text-sm";
  return (
    <div className="overflow-hidden rounded-lg bg-background-secondary" style={look.sidebar}>
      <ServerBanner look={look} online={8} />
      <div className="flex flex-col gap-px px-2 pb-3 pt-2 font-medium text-text-tertiary">
        <span className={`${row} bg-surface-tertiary font-semibold text-text`}>
          <Hash size={16} aria-hidden="true" />
          general
        </span>
        <span className={row}>
          <Hash size={16} aria-hidden="true" />
          announcements
        </span>
        <span className={row}>
          <Volume2 size={16} aria-hidden="true" />
          Lounge
        </span>
      </div>
    </div>
  );
}

/** Control panel, Appearance: every choice redraws the previews. What the app saves on the server is only kept here until the page closes. */
export function AppearanceScreen({ className }: { className?: string }) {
  const [saved, setSaved] = useState<ServerLookChoice>(TIDEPOOL_LOOK);
  const [choice, setChoice] = useState<ServerLookChoice>(TIDEPOOL_LOOK);
  const look = serverLookOf(HOME, choice);
  const set = (change: ServerLookChoice) => setChoice((now) => ({ ...now, ...change }));
  const changed = JSON.stringify(saved) !== JSON.stringify(choice);
  const twoColours = look.bannerFill === "gradient" || look.theme === "duo";
  const icon = `cursor-pointer rounded-[16px] ${PICKED}`;

  return (
    <AppFrame label="The Appearance screen of the control panel" className={className}>
      <div className="h-full overflow-y-auto bg-surface px-3 py-[22px] @xl:px-5 @2xl:px-6">
        <p className="pb-display m-0">Appearance</p>
        <p className="m-0 mb-4 mt-1 text-sm text-text-tertiary">The banner, icon and colours of your server.</p>
        <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* In one column the preview stands between the colours and the banner, near what changes it. */}
          <div className="flex min-w-0 flex-col gap-4 @max-4xl:contents">
            <Panel
              className="@max-4xl:order-1"
              title="Colours"
              action={
                <Button size="sm" variant="secondary" onClick={() => setChoice((now) => randomLook(now))}>
                  <Shuffle size={13} aria-hidden="true" />
                  Surprise me
                </Button>
              }
            >
              <div className="grid gap-6 @xl:grid-cols-2">
                <Group label="Colour">
                  <Swatches label="Colour" value={look.tone} onChange={(tone) => set({ tone })} />
                </Group>
                {twoColours && (
                  <Group label="Second colour">
                    <Swatches label="Second colour" value={look.tone2} onChange={(tone2) => set({ tone2 })} />
                  </Group>
                )}
              </div>
              <Group label="Channel list">
                <ChoiceRow label="Channel list" value={look.theme} onChange={(theme) => set({ theme })} options={THEMES} />
              </Group>
            </Panel>

            <Panel title="Banner" className="@max-4xl:order-3">
              <UploadRow wide />
              <Group label="Pattern">
                <div className="grid grid-cols-2 gap-2.5 @xl:grid-cols-3 @3xl:grid-cols-5">
                  {SERVER_BANNER_CHOICES.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-label={`Banner: ${option.label}`}
                      aria-pressed={look.bannerPattern === option.id}
                      onClick={() => set({ banner_pattern: option.id })}
                      className={`relative flex h-12 cursor-pointer @xl:h-16 items-end overflow-hidden rounded-md p-1.5 text-left ${PICKED}`}
                      style={{ background: serverLookOf(HOME, { ...choice, banner_pattern: option.id }).banner("85% 30%") } as CSSProperties}
                    >
                      <span className="rounded-[5px] bg-black/70 px-1.5 py-[3px] text-xs font-semibold leading-none text-text">{option.label}</span>
                    </button>
                  ))}
                </div>
              </Group>
              <Group label="Drawn on" className={FOLDED}>
                <ChoiceRow label="Drawn on" value={look.bannerFill} onChange={(banner_fill) => set({ banner_fill })} options={FILLS} />
              </Group>
              <div className={`grid gap-6 @5xl:grid-cols-2 ${FOLDED}`}>
                <Group label="Height">
                  <ChoiceRow label="Height" value={look.bannerHeight} onChange={(banner_height) => set({ banner_height })} options={BANNER_HEIGHTS} />
                </Group>
                <Group label="Under the name">
                  <ChoiceRow label="Under the name" value={look.bannerLine} onChange={(banner_line) => set({ banner_line })} options={BANNER_LINES} />
                </Group>
              </div>
            </Panel>

            <Panel title="Name" className={`@max-4xl:order-4 ${FOLDED}`}>
              <div className="grid gap-2.5 @xl:grid-cols-3">
                {NAME_FONTS.map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    aria-label={`Name style: ${font.label}`}
                    aria-pressed={look.nameFont === font.id}
                    onClick={() => set({ name_font: font.id })}
                    className={`h-14 min-w-0 cursor-pointer truncate rounded-md bg-surface-secondary px-3 text-xl text-text hover:bg-surface-tertiary ${PICKED}`}
                    style={NAME_STYLES[font.id]}
                  >
                    Tidepool
                  </button>
                ))}
              </div>
            </Panel>

            <Panel title="Icon" className={`@max-4xl:order-4 ${FOLDED}`}>
              <UploadRow />
              <Group label="Drawn icon">
                <div className="flex flex-wrap gap-3">
                  {ICON_STYLE_CHOICES.map(({ id, label }) => (
                    <button key={id} type="button" aria-label={`Icon style: ${label}`} aria-pressed={!look.icon.face && look.icon.iconStyle === id} title={label} onClick={() => set({ icon_style: id, icon_face: null })} className={icon}>
                      <SpaceIcon id={HOME} name="Tidepool" look={{ iconStyle: id, tone: look.tone }} size={56} radius={16} />
                    </button>
                  ))}
                  {EXPRESSIONS.map((face) => (
                    <button key={face} type="button" aria-label={`Icon style: ${FACE_LABELS[face]}`} aria-pressed={look.icon.face === face} title={FACE_LABELS[face]} onClick={() => set({ icon_face: face })} className={icon}>
                      <SpaceIcon id={HOME} name="Tidepool" look={{ tone: look.tone, face }} size={56} radius={16} />
                    </button>
                  ))}
                </div>
              </Group>
            </Panel>
          </div>

          <div className="flex min-w-0 flex-col gap-3 @max-4xl:order-2 @4xl:sticky @4xl:top-0">
            <div className="flex flex-wrap gap-2">
              <Button disabled={!changed} onClick={() => setSaved(choice)}>
                Save look
              </Button>
              <Button variant="secondary" onClick={() => setChoice(changed ? saved : {})}>
                {changed ? "Undo changes" : "Reset look"}
              </Button>
            </div>
            <SidebarPreview look={look} />
            <ServerCard look={look} className="@max-4xl:hidden" />
          </div>
        </div>
      </div>
    </AppFrame>
  );
}
