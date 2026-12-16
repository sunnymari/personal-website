import { lazy, Suspense, useState, useEffect, useCallback } from "react";
import { FUEL_COLORS } from "./fuelColors.js";
import DailyEnergyFact from "./DailyEnergyFact.jsx";
import HardwareInterest from "./HardwareInterest.jsx";
import AboutProject, { AboutFooterBlurb } from "./AboutProject.jsx";
import AboutMe from "./AboutMe.jsx";
import SproutInHomes from "./SproutInHomes.jsx";
import SproutNews from "./SproutNews.jsx";
import LiveDataTracker from "./LiveDataTracker.jsx";
import JudgingCriteria from "./JudgingCriteria.jsx";
import AskSprout from "./AskSprout.jsx";
import EVPilot from "./EVPilot.jsx";
import GridHero from "./GridHero.jsx";
import { logGridSnapshotEvent } from "./researchLog.js";

const UsClusterMap = lazy(() => import("./UsClusterMap.jsx"));
const GridTrends = lazy(() => import("./GridTrends.jsx"));

const CLUSTERS = [
  { name: "Northern Virginia", lat: 38.95, lng: -77.45, size: "largest", note: "Largest data center market in the world · Ashburn", utility: "Dominion Energy (Virginia Electric & Power)", grid: "PJM" },
  { name: "Silicon Valley", lat: 37.37, lng: -122.04, size: "large", note: "Dense hyperscale + enterprise cluster · Santa Clara", utility: "PG&E / Silicon Valley Power", grid: "CAISO" },
  { name: "Dallas–Fort Worth", lat: 32.93, lng: -97.04, size: "large", note: "Fast-growing hyperscale hub", utility: "Oncor", grid: "ERCOT" },
  { name: "Chicago", lat: 41.88, lng: -87.63, size: "medium", note: "Major interconnection point", utility: "ComEd", grid: "PJM" },
  { name: "Phoenix", lat: 33.45, lng: -112.07, size: "large", note: "Rapid hyperscale expansion", utility: "APS / SRP", grid: "Desert Southwest (no ISO)" },
  { name: "Columbus", lat: 40.00, lng: -83.02, size: "medium", note: "Growing hyperscale corridor", utility: "AEP Ohio", grid: "PJM" },
  { name: "Atlanta", lat: 33.75, lng: -84.39, size: "medium", note: "Southeast hub", utility: "Georgia Power", grid: "Southern Company balancing area" },
];

const GRID_STATES = [
  {
    key: "low",
    label: "Grid relaxed",
    color: "#8FA876",
    price: "$28/MWh",
    demoLoad: 62,
    tip: "Good time to run high-draw appliances — dishwasher, laundry, EV charging. Demand is low across the board.",
  },
  {
    key: "rising",
    label: "Demand climbing",
    color: "#D9A441",
    price: "$74/MWh",
    demoLoad: 82,
    tip: "Afternoon compute + cooling load is ramping up. Consider delaying non-urgent appliance use by a couple hours.",
  },
  {
    key: "peak",
    label: "Peak overlap",
    color: "#C9634B",
    price: "$156/MWh",
    demoLoad: 96,
    tip: "This is likely peak data-center + human demand overlap (late afternoon/evening). If you're on a time-of-use plan, this is the most expensive window — shift what you can to after 9pm.",
  },
];

const TABS = [
  { id: "watch", label: "Now" },
  { id: "ask", label: "Ask Sprout" },
  { id: "ev", label: "EV planner" },
  { id: "hardware", label: "Hardware" },
  { id: "research", label: "Research" },
  { id: "sprouts-in-homes", label: "Sprouts in homes" },
  { id: "news", label: "In the news" },
  { id: "about", label: "About me" },
];

function tabFromHash() {
  const hash = window.location.hash;
  if (hash === "#ev-pilot") return "ev";
  const id = hash.startsWith("#") ? hash.slice(1) : "";
  return TABS.some((tab) => tab.id === id) ? id : "watch";
}

function hashForTab(id) {
  if (id === "watch") return "";
  if (id === "ev") return "#ev-pilot";
  return `#${id}`;
}

const RESEARCH_TABS = [
  { id: "why", label: "Why Sprout" },
  { id: "tracker", label: "Live tracker" },
  { id: "trends", label: "Trends" },
  { id: "fact", label: "Daily fact" },
  { id: "about", label: "About" },
  { id: "howto", label: "How to use" },
];

const HOW_TO_STEPS = [
  {
    title: "Read the map",
    body: "The satellite map shows publicly known U.S. data center hubs. Markers sit at real locations (Ashburn, Santa Clara, Dallas, and more). Drag to pan, scroll to zoom, right-drag or two-finger drag to tilt the 3D view.",
  },
  {
    title: "Watch the grid stress panel",
    body: "The grid panel shows demand relative to the forecast peak using CAISO’s public feed. If the feed is unavailable, Sprout shows the last successful reading or a labeled demo.",
  },
  {
    title: "Check the Daily fact tab",
    body: "Each day we show a green AI routing tip (lowest-carbon model region + Virginia grid context). When Carbonbench’s live API is up we use that; otherwise Sprout serves a curated snapshot so the tab still works.",
  },
  {
    title: "Open the Live tracker",
    body: "The Live tracker lists dated research logs: milestones, daily AI energy facts, grid snapshots, and waitlist interest by day, plus a clear note on why each signal matters.",
  },
  {
    title: "Explore the Trends heatmap",
    body: "Under Research, the Trends tab shows when grid stress peaks (day × hour heatmap) and how price/demand evolved over the past week. Compare regions (CAISO, ERCOT, PJM) to see different grid patterns — based on public feeds, not per-facility data.",
  },
  {
    title: "Join the Hardware waitlist",
    body: "Tell Sprout what device you want (smart plug, display, or both). Signups are stored in our waitlist database and emailed to marissacurry@berkeley.edu — a local backup also stays in this browser.",
  },
  {
    title: "Use the bill tip before big loads",
    body: "Under “What this means for your bill,” you’ll get a plain-language tip: run dishwasher / laundry / EV charging now, or wait. Check this before you start high-draw appliances.",
  },
  {
    title: "Remember the honesty line",
    body: "This page shows known cluster locations and regional demand context — not live per-facility metering. Individual data center energy use isn’t public data.",
  },
];

function useTicker(len, enabled) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => setI((n) => (n + 1) % len), 5000);
    return () => clearInterval(id);
  }, [len, enabled]);
  return i;
}

function useLiveGrid() {
  const [live, setLive] = useState(null);
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/grid");
        const data = res.ok ? await res.json() : null;
        if (cancelled) return;
        if (data?.ok && Number.isFinite(data.pctOfPeak) && Number.isFinite(data.currentMW)) {
          setLive(data);
          setStatus("live");
        } else {
          setStatus((prev) => (prev === "live" || prev === "cached" ? "cached" : "demo"));
        }
      } catch {
        if (!cancelled) setStatus((prev) => (prev === "live" || prev === "cached" ? "cached" : "demo"));
      }
    }
    load();
    const id = setInterval(load, 5 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);
  return { live, status };
}

function useProviders() {
  const [data, setData] = useState(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/providers");
        const json = res.ok ? await res.json() : null;
        if (!cancelled && json?.ok) setData(json);
      } catch {
        /* overlay stays hidden */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return data;
}

function Icon({ children, size = 18, color = "currentColor" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function MapPinIcon({ size, color }) {
  return (
    <Icon size={size} color={color}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </Icon>
  );
}

function ZapIcon({ size, color }) {
  return (
    <Icon size={size} color={color}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </Icon>
  );
}

function ClockIcon({ size, color }) {
  return (
    <Icon size={size} color={color}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </Icon>
  );
}

function TrendingDownIcon({ size, color }) {
  return (
    <Icon size={size} color={color}>
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </Icon>
  );
}

function InfoIcon({ size, color }) {
  return (
    <Icon size={size} color={color}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </Icon>
  );
}

function LightbulbIcon({ size, color }) {
  return (
    <Icon size={size} color={color}>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
    </Icon>
  );
}

function SproutIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 22v-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M12 14c-4-1-7-4-7-8 4 0 7 3 7 8z"
        fill="#9be7bf"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M12 12c4-1 7-3.5 7-7.5-4 0-7 2.5-7 7.5z"
        fill="#63c99a"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export default function DataCenterWatch() {
  const { live, status: gridStatus } = useLiveGrid();
  const idx = useTicker(GRID_STATES.length, gridStatus === "demo");
  const providers = useProviders();
  const [showPlants, setShowPlants] = useState(false);
  const state = live ? GRID_STATES.find((g) => g.key === live.stateKey) || GRID_STATES[idx] : GRID_STATES[idx];
  const [hovered, setHovered] = useState(null);
  const [tab, setTab] = useState(tabFromHash);
  const openTab = useCallback((id) => {
    setTab(id);
    const hash = hashForTab(id);
    if (window.location.hash !== hash) {
      window.history.pushState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
    }
  }, []);

  useEffect(() => {
    const onHash = () => {
      setTab(tabFromHash());
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const [mapOpened, setMapOpened] = useState(tab === "watch");

  useEffect(() => {
    if (tab === "watch") setMapOpened(true);
  }, [tab]);
  const [sub, setSub] = useState("why");
  const onHoverChange = useCallback((name) => setHovered(name), []);

  useEffect(() => {
    if (gridStatus === "live") logGridSnapshotEvent(state, live);
    else if (gridStatus === "demo") logGridSnapshotEvent(state, null);
    // Log once per page load once we know whether the live feed is available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridStatus]);

  return (
    <div className="dcw-root sprout-app">
      <header className="sprout-topbar">
        <div className="sprout-topbar-inner">
          <a className="sprout-wordmark" href="/sprout" aria-label="Sprout dashboard">
            <span className="sprout-wordmark-icon"><SproutIcon size={22} /></span>
            Sprout
          </a>
          <nav className="sprout-top-links" aria-label="Related pages">
            <a href="/">MarisCodes</a>
            <a className="sprout-preview-link" href="/sprout?view=app">App preview <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </header>

      <main className="sprout-content">
        <nav className="sprout-primary-nav" aria-label="Sprout sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => openTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {tab === "ask" ? (
          <AskSprout InfoIcon={InfoIcon} SproutIcon={SproutIcon} gridKey={state.key} live={gridStatus === "live" ? live : null} onOpenTab={openTab} />
        ) : null}

        <div id="ev-pilot" hidden={tab !== "ev"}><EVPilot /></div>

        {tab === "research" ? (
          <div className="max-w-5xl mx-auto px-6 pb-5">
            <nav className="sprout-research-nav" aria-label="Research sections">
              {RESEARCH_TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-current={sub === item.id ? "page" : undefined}
                  onClick={() => setSub(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        ) : null}

        {tab === "research" && sub === "fact" ? (
          <DailyEnergyFact
            InfoIcon={InfoIcon}
            LightbulbIcon={LightbulbIcon}
            ZapIcon={ZapIcon}
          />
        ) : null}

        {tab === "research" && sub === "tracker" ? <LiveDataTracker InfoIcon={InfoIcon} /> : null}
        {tab === "research" && sub === "trends" ? (
          <Suspense fallback={<p className="sprout-page-loading" role="status">Loading grid trends…</p>}>
            <GridTrends InfoIcon={InfoIcon} />
          </Suspense>
        ) : null}

        {tab === "hardware" ? <HardwareInterest SproutIcon={SproutIcon} /> : null}

        {tab === "about" ? <AboutMe /> : null}
        {tab === "news" ? <SproutNews /> : null}
        {tab === "sprouts-in-homes" ? <SproutInHomes onJoin={() => openTab("hardware")} /> : null}

        {tab === "research" && sub === "why" ? <JudgingCriteria InfoIcon={InfoIcon} onOpenTab={setTab} /> : null}

        {tab === "research" && sub === "about" ? <AboutProject InfoIcon={InfoIcon} /> : null}

        {tab === "research" && sub === "howto" ? (
          <section className="max-w-5xl mx-auto px-6 pb-16" aria-label="How to use this page">
            <div
              className="rounded-2xl p-6 sm:p-8"
              style={{
                background: "var(--sprout-surface)",
                border: "1px solid var(--sprout-line)",
                boxShadow: "var(--sprout-shadow)",
              }}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold mb-2" style={{ color: "var(--sprout-accent)" }}>
                <InfoIcon size={16} color="var(--sprout-accent)" />
                How to use this page
              </div>
              <h2 className="display-font text-3xl font-semibold" style={{ color: "var(--sprout-ink)" }}>
                A quick walkthrough
              </h2>
              <p className="text-sm font-semibold text-stone-600 mt-2 max-w-2xl">
                Use Sprout to decide when to run high-draw appliances based on
                regional grid stress near major data center hubs, and help ship hardware.
              </p>

              <ol className="mt-8 space-y-4 list-none p-0 m-0">
                {HOW_TO_STEPS.map((step, i) => (
                  <li
                    key={step.title}
                    className="flex gap-4 rounded-2xl p-4 sm:p-5"
                    style={{
                      background: "var(--sprout-subtle)",
                      border: "1px solid var(--sprout-line)",
                    }}
                  >
                    <span
                      className="display-font shrink-0 flex items-center justify-center w-9 h-9 rounded-full text-sm font-bold"
                      style={{ background: "var(--sprout-pale)", color: "var(--sprout-accent)" }}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="display-font text-lg font-bold" style={{ color: "var(--sprout-ink)" }}>
                        {step.title}
                      </h3>
                      <p className="text-sm font-semibold text-stone-600 mt-1 leading-relaxed">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <button
                type="button"
                className="dcw-tab mt-8"
                onClick={() => openTab("watch")}
                style={{
                  background: "var(--sprout-pale)",
                  color: "var(--sprout-accent)",
                  boxShadow: "none",
                  border: "1px solid #dfa8c7",
                }}
              >
                Back to Now →
              </button>
            </div>
          </section>
        ) : null}

        {/* Keep map mounted so tab switches don't reload MapLibre */}
        <div hidden={tab !== "watch"}>
            {tab === "watch" && <GridHero live={live} status={gridStatus} state={state} onPlan={() => openTab("ask")} />}
            {/* MAP + STATE PANEL */}
            <section id="sprout-map" className="sprout-overview max-w-5xl mx-auto px-6 pb-8 grid lg:grid-cols-5 gap-5">
              <div
                className="lg:col-span-3 min-w-0 rounded-2xl p-4 sm:p-6 relative"
                style={{
                  background: "var(--sprout-surface)",
                  border: "1px solid var(--sprout-line)",
                  boxShadow: "var(--sprout-shadow)",
                }}
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h2 className="sprout-map-title flex items-center gap-2">
                    <MapPinIcon size={17} color="var(--sprout-accent)" />
                    U.S. data center hubs
                  </h2>
                  {providers ? (
                    <button
                      type="button"
                      aria-pressed={showPlants}
                      onClick={() => setShowPlants((v) => !v)}
                      className="dcw-tab"
                      style={{
                        padding: "0.35rem 0.85rem",
                        fontSize: "0.8rem",
                        background: showPlants ? "var(--sprout-pale)" : "var(--sprout-subtle)",
                        color: showPlants ? "var(--sprout-accent)" : "var(--sprout-muted)",
                        border: `2px solid ${showPlants ? "#dfa8c7" : "var(--sprout-line)"}`,
                      }}
                    >
                      {showPlants ? "Hide power plants" : "Show power plants"}
                    </button>
                  ) : (
                    <div className="text-xs font-bold text-stone-400">{CLUSTERS.length} hubs</div>
                  )}
                </div>

                <div className="dcw-map-shell">
                  {mapOpened && (
                    <Suspense fallback={<p className="sprout-page-loading" role="status">Loading the map…</p>}>
                      <UsClusterMap
                        clusters={CLUSTERS}
                        markerColor={live ? "#8FA876" : state.color}
                        hovered={hovered}
                        onHoverChange={onHoverChange}
                        visible={tab === "watch"}
                        plants={providers?.plants || []}
                        showPlants={showPlants}
                      />
                    </Suspense>
                  )}
                </div>
                <div className="mt-2 text-sm font-semibold text-stone-500 min-h-[20px]">
                  {hovered
                    ? (() => {
                        const c = CLUSTERS.find((x) => x.name === hovered);
                        const liveBit = live && c?.grid === "CAISO" ? ` · CAISO demand ${(live.currentMW / 1000).toFixed(1)} GW` : "";
                        return `${hovered} — ${c?.note} · Served by ${c?.utility} · Grid: ${c?.grid}${liveBit}`;
                      })()
                    : "Hover or tap a hub to see its utility and regional grid."}
                </div>
                {providers && showPlants ? (
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-stone-500" aria-label="Power plant legend">
                    {[["nuclear", "Nuclear"], ["gas", "Gas"], ["coal", "Coal"], ["hydro", "Hydro"], ["solar", "Solar"], ["wind", "Wind"]].map(([k, label]) => (
                      <span key={k} className="inline-flex items-center gap-1.5">
                        <span style={{ width: 10, height: 10, borderRadius: 999, background: FUEL_COLORS[k], border: "1px solid rgba(20,20,20,0.5)", display: "inline-block" }} />
                        {label}
                      </span>
                    ))}
                    <span>· dot size = capacity, plants of 1 GW or more</span>
                  </div>
                ) : null}
              </div>

              <div
                className="lg:col-span-2 rounded-2xl p-5 sm:p-6 sprout-grid-summary"
                style={{
                  background: "var(--sprout-dark)",
                  color: "#FAF6F0",
                  boxShadow: "var(--sprout-shadow)",
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <ZapIcon size={18} color={state.color} />
                    <h2 className="display-font text-xl font-bold">{gridStatus === "loading" ? "California demand" : state.label}</h2>
                  </div>
                  <div className="flex items-center gap-1.5" aria-label="Grid stress cycle" style={{ display: gridStatus === "demo" ? "flex" : "none" }}>
                    {GRID_STATES.map((s, i) => (
                      <span
                        key={s.key}
                        className={`state-dot${i === idx ? " active" : ""}`}
                        style={{ background: i === idx ? state.color : "#875874" }}
                      />
                    ))}
                  </div>
                </div>

                <div className="sprout-summary-value display-font font-bold" style={{ color: state.color }}>
                  {live ? `${(live.currentMW / 1000).toFixed(1)} GW` : gridStatus === "loading" ? "—" : state.price}
                </div>
                <div className="text-xs font-bold mt-0.5" style={{ color: "#edc8db" }}>
                  {live
                    ? `${gridStatus === "cached" ? "Last CAISO reading" : "CAISO demand"} · ${live.pctOfPeak}% of forecast peak · ${live.asOf}`
                    : gridStatus === "loading" ? "Checking the CAISO feed…" : "Illustrative wholesale price · Demo mode"}
                </div>
                {live?.price ? (
                  <div className="mt-2 text-sm font-bold" style={{ color: "var(--sprout-pale)" }}>
                    {gridStatus === "cached" ? "Last wholesale price" : "Wholesale price"} · ${live.price.usdPerMWh.toFixed(2)}/MWh
                    <span className="block text-xs font-semibold mt-0.5" style={{ color: "#edc8db" }}>
                      CAISO {live.price.hub} hub. Your utility rate determines what you pay.
                    </span>
                  </div>
                ) : null}

                <div className="mt-5 pt-5" style={{ borderTop: "1px solid #55554A" }}>
                  <div className="flex items-center gap-1.5 text-sm font-bold mb-1.5" style={{ color: "var(--sprout-pale)" }}>
                    <LightbulbIcon size={15} color="var(--sprout-pale)" />
                    What this means for your bill
                  </div>
                  <p className="text-sm font-semibold leading-relaxed fade" style={{ color: "#f4dce8" }}>
                    {gridStatus === "loading" ? "Check the time-of-use rates on your utility bill before scheduling an appliance or EV charge." : state.tip}
                  </p>
                </div>

                <div
                  className="mt-5 rounded-2xl px-3.5 py-3 text-xs font-semibold leading-relaxed"
                  style={{ background: "rgba(255,196,229,0.15)", color: "#f4dce8" }}
                >
                  {gridStatus === "live"
                    ? "California ISO demand updates every five minutes."
                    : gridStatus === "cached"
                      ? "The CAISO feed is unavailable. You’re viewing the last successful reading."
                      : gridStatus === "loading"
                        ? "The dashboard is connecting to California ISO."
                        : "The CAISO feed is unavailable. The dashboard is showing example conditions."}
                </div>

                <button
                  type="button"
                  className="dcw-tab mt-5 w-full"
                  onClick={() => openTab("ask")}
                  style={{
                    background: "var(--sprout-pale)",
                    color: "var(--sprout-accent)",
                    border: "1px solid #dfa8c7",
                  }}
                >
                  Get tonight&apos;s plan →
                </button>
              </div>
            </section>

            {/* PROVIDERS */}
            {providers ? (
              <section className="max-w-5xl mx-auto px-6 pb-8">
                <div
                  className="rounded-2xl p-5"
                  style={{ background: "var(--sprout-surface)", border: "1px solid var(--sprout-line)" }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="display-font text-lg font-bold" style={{ color: "var(--sprout-ink)" }}>
                      Largest U.S. energy providers
                    </h3>
                    <span className="text-xs font-bold text-stone-500">by generating capacity</span>
                  </div>
                  <ul className="mt-3 grid sm:grid-cols-2 gap-x-8 gap-y-2 list-none p-0 m-0">
                    {providers.providers.slice(0, 8).map((p) => (
                      <li key={p.name}>
                        <div className="flex justify-between gap-3 text-sm font-bold" style={{ color: "var(--sprout-ink)" }}>
                          <span className="truncate">{p.name}</span>
                          <span className="shrink-0">{(p.mw / 1000).toFixed(1)} GW</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full" style={{ background: "rgba(143,168,118,0.2)" }}>
                          <div
                            className="h-1.5 rounded-full"
                            style={{ width: `${Math.round((p.mw / providers.providers[0].mw) * 100)}%`, background: "#8FA876" }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs font-semibold text-stone-500 mt-3 leading-relaxed">
                    Nameplate capacity from EIA&apos;s U.S. Energy Atlas, not real-time output. Live demand is
                    currently connected for California (CAISO) only.
                  </p>
                </div>
              </section>
            ) : null}

            {/* QUICK TIPS */}
            <section className="max-w-5xl mx-auto px-6 pb-14">
              <div
                className="rounded-2xl p-5 grid sm:grid-cols-2 gap-5"
                style={{
                  background: "var(--sprout-surface)",
                  border: "1px solid var(--sprout-line)",
                }}
              >
                <div className="flex gap-3">
                  <span className="shrink-0 mt-0.5"><ClockIcon size={20} color="var(--sprout-accent)" /></span>
                  <p className="text-sm font-semibold text-stone-600">
                    <strong style={{ color: "var(--sprout-ink)" }}>Check before big loads.</strong>{" "}
                    Use the grid reading to see when regional demand is lower.
                  </p>
                </div>
                <div className="flex gap-3">
                  <span className="shrink-0 mt-0.5"><TrendingDownIcon size={20} color="#D9A441" /></span>
                  <p className="text-sm font-semibold text-stone-600">
                    <strong style={{ color: "var(--sprout-ink)" }}>Match your plan.</strong>{" "}
                    If you have time-of-use billing, your utility’s schedule tells you when electricity costs less.
                  </p>
                </div>
              </div>
            </section>
        </div>

      </main>

      <footer className="sprout-footer"><AboutFooterBlurb /></footer>
    </div>
  );
}
