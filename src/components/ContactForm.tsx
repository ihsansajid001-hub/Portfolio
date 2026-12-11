"use client";

import { useState } from "react";

type State = { kind: "idle" | "sending" | "sent" | "error"; msg?: string };

const field =
  "w-full border border-line bg-ink-2/60 px-4 py-3.5 text-[16px] text-fg placeholder:text-dim backdrop-blur-sm transition-colors focus:border-accent/60 focus:outline-none";

export default function ContactForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Couldn't send right now.");
      form.reset();
      setState({ kind: "sent" });
    } catch (err) {
      setState({ kind: "error", msg: err instanceof Error ? err.message : "Couldn't send right now." });
    }
  }

  if (state.kind === "sent") {
    return (
      <div role="status" className="w-full max-w-xl border border-line bg-ink-2/60 px-6 py-10 text-center backdrop-blur-sm">
        <p className="heading text-[28px]">Message sent.</p>
        <p className="mt-3 text-fg/65">Thank you — I&apos;ll reply within a day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-xl space-y-3 text-left" noValidate={false}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Your name</span>
          <input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" className={field} />
        </label>
        <label className="block">
          <span className="sr-only">Your email</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="Your email" className={field} />
        </label>
      </div>
      <label className="block">
        <span className="sr-only">Message</span>
        <textarea name="message" required maxLength={5000} rows={5} placeholder="What are you building?" className={`${field} resize-y`} />
      </label>
      {/* hidden from people; bots fill it in and get ignored */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p aria-live="polite" className={`text-[14px] ${state.kind === "error" ? "text-[#f0a3a3]" : "text-dim"}`}>
          {state.kind === "error" ? state.msg : "I read every message myself."}
        </p>
        <button type="submit" disabled={state.kind === "sending"} className="btn btn-primary disabled:opacity-60">
          {state.kind === "sending" ? "Sending…" : "Send message"} <span className="arr">→</span>
        </button>
      </div>
    </form>
  );
}
