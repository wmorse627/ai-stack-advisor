"use client";

import { useState } from "react";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "subscribed" }
  | { kind: "error"; message: string };

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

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
      <p role="status" className="rounded-lg bg-white/10 px-4 py-3 text-base font-semibold text-white">
        Subscribed. The next comparison will land in your inbox.
      </p>
    );
  }

  return (
    <form onSubmit={subscribe} noValidate={false}>
      <label htmlFor="newsletter-email" className="block text-sm font-medium text-white/85">
        Email address
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-white/30 bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70"
        />
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="rounded-lg bg-marigold px-6 py-3 text-base font-bold text-ink shadow-[0_2px_0_var(--color-marigold-deep)] hover:bg-marigold-deep disabled:opacity-70"
        >
          {state.kind === "sending" ? "Subscribing" : "Subscribe"}
        </button>
      </div>
      {state.kind === "error" ? (
        <p role="alert" className="mt-3 text-sm font-medium text-white">
          {state.message}
        </p>
      ) : (
        <p className="mt-3 text-sm text-white/70">One email per new comparison. Unsubscribe any time.</p>
      )}
    </form>
  );
}
