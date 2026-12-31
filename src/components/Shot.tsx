/** The screenshots in `public/shots`, with their size in pixels so the page does not move while they load. */
const SIZES = {
  appearance: [2024, 1544],
  call: [1356, 1560],
  "card-inez": [600, 810],
  "card-maya": [602, 920],
  "card-theo": [600, 810],
  "commands-reply": [1472, 404],
  commands: [1472, 564],
  "dm-inez": [1248, 1368],
  "dm-lena": [1248, 1368],
  peers: [2024, 1264],
  phone: [900, 1846],
  roles: [2024, 1544],
  safety: [892, 560],
} as const;

export type ShotName = keyof typeof SIZES;

export function Shot({ name, alt }: { name: ShotName; alt: string }) {
  const [width, height] = SIZES[name];
  return <img src={`/shots/${name}.webp`} alt={alt} width={width} height={height} loading="lazy" decoding="async" className={`pb-shot block h-auto w-full ${name.startsWith("card-") ? "!rounded-[18px]" : ""}`} />;
}
