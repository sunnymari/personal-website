import { useCallback, useEffect, useState } from "react";
import { getDailyAiEnergyFact } from "./energyFacts.js";
import { logDailyFactEvent } from "./researchLog.js";

export default function DailyEnergyFact({ InfoIcon, LightbulbIcon, ZapIcon }) {
  const [fact, setFact] = useState(null);
  const [status, setStatus] = useState("loading");

  const load = useCallback(async (force = false) => {
    setStatus("loading");
    try {
      const f = await getDailyAiEnergyFact({ force });
      setFact(f);
      setStatus(f.live ? "live" : f.snapshot ? "snapshot" : "fallback");
      logDailyFactEvent(f);
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  return (
    <section className="max-w-5xl mx-auto px-6 pb-16" aria-label="Daily AI energy fact">
      <div
        className="rounded-2xl p-6 sm:p-8"
        style={{
          background: "var(--sprout-surface)",
          border: "1px solid var(--sprout-line)",
          boxShadow: "var(--sprout-shadow)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 text-sm font-extrabold" style={{ color: "var(--sprout-accent)" }}>
            <LightbulbIcon size={16} color="var(--sprout-accent)" />
            Daily AI energy fact
          </div>
          <div className="flex items-center gap-2">
            <span
              className="text-xs font-bold rounded-full px-3 py-1"
              style={{
                background:
                  status === "live"
                    ? "rgba(143,168,118,0.25)"
                    : status === "snapshot"
                      ? "rgba(143,168,118,0.18)"
                      : "rgba(242,198,194,0.45)",
                color: status === "live" || status === "snapshot" ? "#4F6440" : "var(--sprout-accent)",
              }}
            >
              {status === "loading"
                ? "Fetching…"
                : status === "live"
                  ? fact?.fromCache
                    ? "Cached for today · Carbonbench"
                    : "Live · Carbonbench"
                  : status === "snapshot"
                    ? fact?.fromCache
                      ? "Cached · green routing tip"
                      : "Green routing tip ready"
                    : status === "fallback"
                      ? "Companion tip"
                      : "Couldn’t load"}
            </span>
            <button
              type="button"
              className="dcw-tab"
              onClick={() => load(true)}
              disabled={status === "loading"}
              style={{
                background: "var(--sprout-pale)",
                color: "var(--sprout-accent)",
                border: "1.5px solid #E8A8A3",
                padding: "0.4rem 0.85rem",
                fontSize: "0.8rem",
                opacity: status === "loading" ? 0.7 : 1,
              }}
            >
              Refresh
            </button>
          </div>
        </div>

        <h2 className="display-font text-3xl font-semibold" style={{ color: "var(--sprout-ink)" }}>
          {status === "loading" ? "Loading today’s tip…" : fact?.headline || "Energy tip"}
        </h2>

        <p className="text-base font-semibold text-stone-600 mt-3 leading-relaxed max-w-3xl">
          {status === "loading"
            ? "Pulling the lowest-carbon AI routing insight and Virginia grid intensity from Carbonbench."
            : fact?.body}
        </p>

        {fact?.metric ? (
          <div
            className="mt-6 inline-flex items-center gap-2 rounded-2xl px-4 py-3"
            style={{ background: "var(--sprout-ink)", color: "#FAF6F0" }}
          >
            <ZapIcon size={16} color="var(--sprout-accent)" />
            <span className="text-xs font-bold" style={{ color: "#b7cec4" }}>
              {fact.metric.label}
            </span>
            <span className="display-font text-lg font-bold" style={{ color: "var(--sprout-pale)" }}>
              {fact.metric.value}
            </span>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-start gap-2 text-xs font-semibold text-stone-500">
          <InfoIcon size={14} color="var(--sprout-accent)" />
          <span>
            {fact?.source || "Carbonbench"} · rotates model family daily · pairs with Sprout’s upcoming
            CAISO / EIA live feed.{" "}
            {fact?.snapshot
              ? "Showing Sprout’s cached green-routing tip while Carbonbench’s live database is reconnecting."
              : "Not live per-facility metering."}
          </span>
        </div>
      </div>
    </section>
  );
}
