"use client";

import { useId, useState } from "react";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "subscribed" }
  | { kind: "error"; message: string };

/** `tone` matches the background the form sits on: "dark" for the brand band, "light" for page and article backgrounds. */
export function NewsletterForm({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const dark = tone === "dark";

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    setState({ kind: "sending" });
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setState({ kind: "subscribed" });
        setEmail("");
      } else {
        setState({
          kind: "error",
          message: data.error || "That did not go through. Try again in a minute.",
        });
      }
    } catch {
      setState({ kind: "error", message: "No connection. Check your network and try again." });
    }
  }

  if (state.kind === "subscribed") {
    return (
      <p
        role="status"
        className={`rounded-lg px-4 py-3 text-base font-semibold ${
          dark ? "bg-white/10 text-white" : "bg-brand-wash text-brand-deep"
        }`}
      >
        Subscribed. The next comparison will land in your inbox.
      </p>
    );
  }

  return (
    <form onSubmit={subscribe}>
      <label htmlFor={id} className={`block text-sm font-medium ${dark ? "text-white/85" : "text-muted"}`}>
        Email address
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={`min-w-0 flex-1 rounded-lg border bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70 ${
            dark ? "border-white/30" : "border-line"
          }`}
        />
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="rounded-lg bg-gold px-6 py-3 text-base font-bold text-ink shadow-[0_2px_0_var(--color-gold-deep)] hover:bg-gold-deep disabled:opacity-70"
        >
          {state.kind === "sending" ? "Subscribing" : "Subscribe"}
        </button>
      </div>
      {state.kind === "error" ? (
        <p role="alert" className={`mt-3 text-sm font-medium ${dark ? "text-white" : "text-ink"}`}>
          {state.message}
        </p>
      ) : (
        <p className={`mt-3 text-sm ${dark ? "text-white/70" : "text-muted"}`}>
          One email per new comparison. Unsubscribe any time.
        </p>
      )}
    </form>
  );
}
