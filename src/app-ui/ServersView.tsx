import { useEffect, useState } from "react";

import type { Message } from "./Chat";

const ROWS = 3;

const base64Url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Filled up and encrypted the way the app does it (AES-256-GCM, a new key for each message). */
async function encrypt(text: string): Promise<string> {
  const written = new TextEncoder().encode(JSON.stringify({ text }));
  const padded = new Uint8Array(Math.ceil((written.length + 1) / 256) * 256).fill(0x20);
  padded.set(written);
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  return base64Url(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: crypto.getRandomValues(new Uint8Array(12)) }, key, padded)));
}

/** A conversation as the servers that carry it have it: who and when, and nothing of what. */
export function ServersView({ messages }: { messages: Message[] }) {
  const [sealed, setSealed] = useState<Record<string, string>>({});
  const last = messages.slice(-ROWS);

  useEffect(() => {
    let gone = false;
    for (const { id, text } of messages.slice(-ROWS)) {
      void encrypt(text).then((body) => !gone && setSealed((now) => (now[id] ? now : { ...now, [id]: body })));
    }
    return () => {
      gone = true;
    };
  }, [messages]);

  return (
    <figure className="m-0 mt-7 overflow-hidden rounded-xl bg-surface shadow-[0_0_0_1px_var(--color-border)] sm:mt-10">
      <figcaption className="border-b border-border-secondary px-4 py-2.5 text-sm text-text-tertiary">What tidepool.example and kelp.example have of it</figcaption>
      <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-4 font-mono text-[13px] leading-relaxed sm:text-sm">
        {last.map(({ id, from, at }) => (
          <li key={id} className="flex gap-4 max-sm:flex-col max-sm:gap-0">
            <span className="shrink-0 text-text-tertiary">
              {at} {from}
            </span>
            {/* Read out, this would be 360 letters and digits. */}
            <span className="sr-only">Encrypted</span>
            <span aria-hidden="true" className="min-w-0 flex-1 truncate text-text-body">
              {sealed[id] ?? " "}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
