import { useEffect, useState } from "react";
import { WHY_TRACKER_MATTERS, fetchResearchLogs } from "./researchLog.js";

const KIND_LABEL = {
  milestone: "Milestone",
  daily_fact: "Daily fact",
  grid_snapshot: "Grid snapshot",
  waitlist_signal: "Waitlist",
  session: "Session",
};

const KIND_COLOR = {
  milestone: "var(--sprout-accent)",
  daily_fact: "#8FA876",
  grid_snapshot: "#D9A441",
  waitlist_signal: "#6B7FA8",
  session: "#8f5f79",
};

const ALL_KINDS = ["milestone", "daily_fact", "grid_snapshot", "waitlist_signal", "session"];

function formatDate(isoDay) {
  if (!isoDay) return "";
  const d = new Date(`${isoDay}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDay;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function LiveDataTracker({ InfoIcon }) {
  const [logs, setLogs] = useState([]);
  const [live, setLive] = useState(false);
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const result = await fetchResearchLogs();
      if (cancelled) return;
      setLogs(result.logs || []);
      setLive(Boolean(result.live));
      setNote(result.note || null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredLogs = kindFilter === "all"
    ? logs
    : logs.filter((log) => log.kind === kindFilter);

  const dates = [...new Set(logs.map((l) => l.log_date).filter(Boolean))];
  const latestDate = dates.length ? dates[0] : null;
  const kindCounts = {};
  logs.forEach((log) => {
    const k = log.kind || "session";
    kindCounts[k] = (kindCounts[k] || 0) + 1;
  });

  return (
    <section className="max-w-5xl mx-auto px-6 pb-16" aria-label="Live data tracker">
      <div
        className="rounded-2xl p-6 sm:p-8"
        style={{
          background: "var(--sprout-surface)",
          border: "1px solid var(--sprout-line)",
          boxShadow: "var(--sprout-shadow)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold mb-2" style={{ color: "var(--sprout-accent)" }}>
          {InfoIcon ? <InfoIcon size={16} color="var(--sprout-accent)" /> : null}
          Live data tracker
        </div>

        <h2 className="display-font text-3xl sm:text-4xl font-semibold" style={{ color: "var(--sprout-ink)" }}>
          Dated research log
        </h2>
        <p className="text-base font-semibold text-stone-600 mt-3 leading-relaxed max-w-3xl">
          Every entry below has a date. This is Sprout&apos;s memory: what was logged, when it was
          logged, and why that signal matters for AI-energy visibility.
        </p>

        <div
          className="mt-6 grid sm:grid-cols-2 gap-4"
        >
          <div
            className="rounded-2xl p-4"
            style={{
              background: live ? "rgba(143,168,118,0.15)" : "rgba(217,164,65,0.15)",
              border: live ? "1.5px solid rgba(143,168,118,0.35)" : "1.5px solid rgba(217,164,65,0.35)",
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wide" style={{ color: "var(--sprout-muted)" }}>
                System status
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide"
                style={{
                  background: live ? "rgba(143,168,118,0.28)" : "rgba(217,164,65,0.28)",
                  color: live ? "#4f6b3f" : "#8a6a20",
                }}
              >
                {live ? "● Live DB" : "○ Seed/demo"}
              </span>
            </div>
            <p className="text-sm font-semibold text-stone-700 leading-relaxed">
              {live
                ? "Connected to Supabase. Showing live research logs + seed milestones."
                : note || "API online. Database not linked yet — showing seed milestones + local entries."}
            </p>
          </div>

          <div
            className="rounded-2xl p-4"
            style={{ background: "rgba(242,198,194,0.18)", border: "1.5px solid rgba(232,168,163,0.35)" }}
          >
            <span className="text-xs font-extrabold uppercase tracking-wide" style={{ color: "var(--sprout-muted)" }}>
              Diagnostic stats
            </span>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold text-stone-700">
              <span>{logs.length} {logs.length === 1 ? "entry" : "entries"}</span>
              <span>{dates.length} {dates.length === 1 ? "day" : "days"} logged</span>
              {latestDate ? <span>Latest: {formatDate(latestDate)}</span> : null}
            </div>
          </div>
        </div>

        <div
          className="mt-6 rounded-2xl p-4 sm:p-5"
          style={{ background: "rgba(242,198,194,0.28)", border: "1.5px solid rgba(232,168,163,0.55)" }}
        >
          <h3 className="display-font text-xl font-semibold" style={{ color: "var(--sprout-accent)" }}>
            {WHY_TRACKER_MATTERS.headline}
          </h3>
          <p className="text-sm font-semibold text-stone-700 mt-2 leading-relaxed">
            {WHY_TRACKER_MATTERS.body}
          </p>
        </div>

        <div className="mt-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-extrabold uppercase tracking-wide" style={{ color: "var(--sprout-muted)" }}>
              Filter by kind
            </span>
            <span className="text-xs font-bold text-stone-500">({filteredLogs.length} shown)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setKindFilter("all")}
              className="rounded-full px-3.5 py-1.5 text-xs font-bold transition-all"
              style={{
                background: kindFilter === "all" ? "var(--sprout-ink)" : "#FFF8F4",
                color: kindFilter === "all" ? "#FFF8F4" : "var(--sprout-muted)",
                border: `1.5px solid ${kindFilter === "all" ? "var(--sprout-ink)" : "#d8e9e2"}`,
              }}
            >
              All ({logs.length})
            </button>
            {ALL_KINDS.map((k) => {
              const count = kindCounts[k] || 0;
              const color = KIND_COLOR[k] || "var(--sprout-muted)";
              const active = kindFilter === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  disabled={count === 0}
                  className="rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{
                    background: active ? color : "rgba(255,255,255,0.8)",
                    color: active ? "#FFF" : color,
                    border: `1.5px solid ${color}`,
                  }}
                >
                  {KIND_LABEL[k]} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {note && !live ? (
          <div
            className="mt-5 rounded-2xl p-4 text-sm font-semibold leading-relaxed"
            style={{ background: "rgba(217,164,65,0.15)", color: "#8a6a20", border: "1.5px solid rgba(217,164,65,0.3)" }}
          >
            <span className="font-extrabold">Note:</span> {note}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-8 text-center py-8">
            <p className="text-sm font-bold text-stone-500">Loading tracker…</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="mt-8 text-center py-8">
            <p className="text-sm font-bold text-stone-500">
              No entries match {kindFilter === "all" ? "your filter" : `"${KIND_LABEL[kindFilter]}"`}.
            </p>
          </div>
        ) : (
          <ol className="mt-8 space-y-4 list-none p-0 m-0">
            {filteredLogs.map((log) => {
              const kind = log.kind || "session";
              const color = KIND_COLOR[kind] || "var(--sprout-muted)";
              return (
                <li
                  key={log.id || `${log.log_date}-${log.title}`}
                  className="rounded-2xl p-4 sm:p-5"
                  style={{
                    background: "rgba(250,246,240,0.9)",
                    border: "1px solid var(--sprout-line)",
                  }}
                >
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <time
                      dateTime={log.log_date}
                      className="rounded-full px-3 py-1 text-xs font-extrabold"
                      style={{ background: "var(--sprout-ink)", color: "#FFF8F4" }}
                    >
                      {formatDate(log.log_date)}
                    </time>
                    <span
                      className="rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide"
                      style={{ background: "rgba(255,255,255,0.8)", color, border: `1.5px solid ${color}` }}
                    >
                      {KIND_LABEL[kind] || kind}
                    </span>
                  </div>
                  <h3 className="display-font text-xl font-semibold" style={{ color: "var(--sprout-ink)" }}>
                    {log.title}
                  </h3>
                  <p className="text-sm font-semibold text-stone-600 mt-2 leading-relaxed">{log.summary}</p>
                  <p className="text-sm font-bold mt-3 leading-relaxed" style={{ color: "#7A9464" }}>
                    Why this matters: {log.why_important}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
