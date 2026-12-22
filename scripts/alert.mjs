#!/usr/bin/env node
// Send one alert message to ALERT_WEBHOOK_URL. Used by the workflows when a
// run fails. Exits quietly when the variable is not set.
//
// Usage: node scripts/alert.mjs "Daily Engine failed"

import { loadEnv, log, notify } from "./lib/engine.mjs";

loadEnv();
const text = process.argv.slice(2).join(" ").trim() || "AI Stack Advisor: a workflow needs attention.";
if (!process.env.ALERT_WEBHOOK_URL) {
  log("ALERT_WEBHOOK_URL is not set. No alert sent.");
} else {
  const sent = await notify(text);
  log(sent ? "Alert sent." : "Alert could not be delivered.");
}
