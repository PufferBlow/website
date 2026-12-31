import { fishUrl, lookOf, settingsOf, type Expression, type Look, type ProfileSettings, type RoleBadgeData } from "@pufferblow/spines";

/** The made-up people of two made-up servers. How each one looks is worked out by the same code the app uses. */

export interface Role {
  name: string;
  badge: RoleBadgeData;
}

export interface Person {
  name: string;
  host: string;
  avatar: string;
  /** The colour their name is written in. */
  colour: string;
  look: Look;
  about?: string;
  role?: Role;
}

export const HOME = "tidepool.example";

export const ROLES = {
  owner: { name: "Server Owner", badge: { tier: "staff", tone: "brass", glyph: "crown" } },
  moderator: { name: "Moderator", badge: { tier: "staff", tone: "sky", glyph: "shield" } },
  watch: { name: "Harbour watch", badge: { tier: "staff", tone: "sky", glyph: "lifebuoy" } },
  mapmaker: { name: "Mapmaker", badge: { tier: "community", tone: "rose", glyph: "brush" } },
  radio: { name: "Radio crew", badge: { tier: "community", tone: "violet", glyph: "broadcast" } },
} satisfies Record<string, Role>;

function person(name: string, chosen: Partial<ProfileSettings>, rest: { about?: string; role?: Role; host?: string } = {}): Person {
  const host = rest.host ?? HOME;
  const look = lookOf({ username: name, origin_server: host, profile_settings: { ...settingsOf(null), ...chosen } });
  return { name, host, look, colour: look.hex, avatar: fishUrl(look.expression, look.tone), about: rest.about, role: rest.role };
}

/** Someone from another server: only their name crosses over, so the server you are on picks a fish and a colour for them. */
function visitor(name: string, host: string, face: Expression, tone: string, colour: Partial<ProfileSettings>): Person {
  return { ...person(name, colour, { host }), avatar: fishUrl(face, tone) };
}

export const PEOPLE = {
  maya: person(
    "maya",
    { tone: "brass", tone2: "coral", frame: "spines", banner_pattern: "school", card_theme: "tinted", name_effect: "colour", expression: "happy", links: [{ label: "Tide tables", url: "https://tides.example/harbour" }] },
    { about: "Runs this place from a cupboard in the hallway. Tides, boats, bad puns.", role: ROLES.owner },
  ),
  theo: person("theo", { tone: "sky", frame: "bubbles", banner_pattern: "ripple", expression: "wink", card_theme: "fade" }, { about: "Sensors, solder, sea.", role: ROLES.watch }),
  inez: person(
    "inez",
    { tone: "rose", tone2: "violet", frame: "duo", banner_pattern: "peek", expression: "default", card_theme: "duo", card_effect: "bubbles", name_effect: "gradient", name_font: "marcellus" },
    { about: "Draws maps of places that keep moving.", role: ROLES.mapmaker },
  ),
  priya: person("priya", { tone: "violet", frame: "ring", expression: "surprised" }, { about: "Radio, mostly.", role: ROLES.radio }),
  wren: person("wren", { tone: "brass", expression: "happy", frame: "scales" }, { role: ROLES.radio }),
  jonas: person("jonas", { tone: "coral", expression: "grumpy" }),
  sam: person("sam", { tone: "sage", expression: "sleepy" }, { about: "Up before the gulls." }),
  /** Lena, as people on tidepool.example see her. */
  lena: visitor("lena", "kelp.example", "sleepy", "silver", { tone: "brass" }),
} satisfies Record<string, Person>;

export type PersonId = keyof typeof PEOPLE;

/** The same two people on Lena's server, where she has her own look and Inez is the visitor. */
export const ON_KELP: Partial<Record<PersonId, Person>> = {
  lena: person("lena", { tone: "sky", expression: "wink" }, { host: "kelp.example" }),
  inez: visitor("inez", HOME, "grumpy", "brass", { tone: "brass" }),
};

export const BOT = { name: "Tidekeeper", avatar: fishUrl("grumpy", "coral") };
