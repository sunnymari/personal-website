// Copy is from the Draki Pink Hackathon deck (slide text and speaker notes).
// Do not add prices, dates, or counts that are not in that deck.

export const PITCH_SECTION_IDS = [
  "meet-team-rosa",
  "app-status",
  "first-pilot",
  "grid-surge-alerts",
  "sprout-timeline",
  "ways-to-make-money",
  "grid-words",
];

const NAV = [
  { href: "#meet-team-rosa", label: "Team" },
  { href: "#app-status", label: "App status" },
  { href: "#first-pilot", label: "Pilot" },
  { href: "#grid-surge-alerts", label: "Alerts" },
  { href: "#sprout-timeline", label: "Timeline" },
  { href: "#ways-to-make-money", label: "Money" },
  { href: "#grid-words", label: "Glossary" },
];

const MARISSA_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/marissa-curry-93674b33" },
  { label: "GitHub", href: "https://github.com/sunnymari" },
  { label: "Site", href: "https://marissacodes.com", sameSite: true },
  { label: "Instagram", href: "https://www.instagram.com/marisummerss_" },
  { label: "X", href: "https://x.com/marisummerss" },
  { label: "TikTok", href: "https://www.tiktok.com/@marisummerss" },
  { label: "YouTube", href: "https://www.youtube.com/@marisummerss" },
];

const SARTHAK_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sarthak-chauhan-795138171/" },
  { label: "GitHub", href: "https://github.com/sarthak0699" },
];

const ARMS = [
  "Control",
  "Reminder, or a grid-surge alert",
  "Opt-in agent-scheduled charge, with departure-time and minimum-charge rules and a one-tap override",
];

const MEASURES = [
  "kWh shifted out of peak hours (4–9 pm), against each home’s own baseline and a control group",
  "Deadline-met rate: car ready on time",
  "Override rate: schedule overrides",
  "Time-of-use bill savings, priced from hour-by-hour interval data from PG&E’s Green Button export and the charger, not just monthly bills",
];

const NOW = [
  "CAISO (California’s grid operator) demand and price every 5 minutes, for regional context.",
  "Gemini plans from the live reading.",
  "Map of seven real data center hubs.",
  "Hardware waitlist.",
];

const NEXT = [
  "First pilot: one EV charger integration in one California utility territory. Reminder vs. opt-in agent-scheduled charge.",
  "Expand the live feed beyond California with EIA data.",
];

const LATER = [
  "Ship the smart plug and kitchen display.",
  "Partner with a California demand-response (pay-to-shift) program on measured kWh shifted.",
];

const MONEY = [
  {
    title: "Free household app",
    body: "The growth engine. Saves people money. No account, no install.",
    icon: "flag",
  },
  {
    title: "Hardware",
    body: "Smart plug / load monitor and kitchen display. The waitlist tests demand by device type before manufacturing spend.",
    icon: "circle",
  },
  {
    title: "Utility & aggregator pilots",
    body: "Start with one EV charger integration in one California utility territory. PG&E, SCE, SDG&E programs and aggregators pay for measured load shifts (FERC Order 2222).",
    icon: "sun",
    focus: true,
  },
  {
    title: "Sprout Plus · planned",
    body: "Opt-in agent scheduling that charges the car and runs appliances for you.",
    icon: "spark",
  },
  {
    title: "Insights · potential",
    body: "Aggregate evidence of how much load moves when households delegate, for utilities, researchers and grid operators.",
    icon: "pie",
  },
];

const TERMS = [
  {
    title: "Peak hours",
    note: "(4–9 pm)",
    body: "When everyone uses power at once, so it costs the most.",
    deep: true,
  },
  {
    title: "kWh",
    body: "A unit of energy. A dishwasher load is about 1–2 kWh.",
    deep: false,
  },
  {
    title: "GW of demand",
    body: "How much power the whole state is pulling right now.",
    deep: true,
  },
  {
    title: "Time-of-use rate",
    body: "Your price per kWh changes with the time of day.",
    deep: false,
  },
  {
    title: "Load shifting",
    body: "Doing the same chore at a cheaper, calmer time.",
    deep: false,
  },
  {
    title: "Demand response",
    body: "Utilities paying people to use less at peak.",
    deep: true,
  },
  {
    title: "CAISO",
    body: "The group that runs California’s grid and shares live data.",
    deep: false,
  },
  {
    title: "Aggregator",
    body: "A company that bundles many homes’ flexibility to sell to the grid.",
    deep: true,
  },
];

function Card({ id, label, children }) {
  return (
    <section
      id={id}
      aria-label={label}
      className="pitch-block rounded-[2rem] p-6 sm:p-8"
    >
      {children}
    </section>
  );
}

function Eyebrow({ children, color = "#8FA876" }) {
  return (
    <p className="text-sm font-extrabold mb-2" style={{ color }}>
      {children}
    </p>
  );
}

function Lines({ items }) {
  return (
    <ul className="pitch-lines">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function PersonLinks({ links }) {
  return (
    <ul className="pitch-links">
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            className="dcw-about-link"
            {...(link.sameSite
              ? {}
              : { target: "_blank", rel: "noopener noreferrer" })}
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function MiniIcon({ name, color }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
  };
  if (name === "flag") {
    return (
      <svg {...common}>
        <path fill={color} d="M6 3h1.7v18H6z" />
        <path fill={color} d="M7.7 4.2h10.2L15.2 8l2.7 3.8H7.7z" />
      </svg>
    );
  }
  if (name === "circle") {
    return (
      <svg {...common} fill="none" stroke={color} strokeWidth="2.4">
        <circle cx="12" cy="12" r="6.5" />
      </svg>
    );
  }
  if (name === "sun") {
    return (
      <svg {...common} fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
        <circle cx="12" cy="12" r="3.1" fill={color} stroke="none" />
        <path d="M12 3.2v2.1M12 18.7V20.8M3.2 12h2.1M18.7 12h2.1M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5" />
      </svg>
    );
  }
  if (name === "spark") {
    return (
      <svg {...common} fill={color}>
        <path d="M12 2.5l1.5 6 6 1.5-6 1.5-1.5 6-1.5-6-6-1.5 6-1.5L12 2.5z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path fill={color} opacity="0.35" d="M12 3.2a8.8 8.8 0 1 0 8.8 8.8H12V3.2z" />
      <path fill={color} d="M13.2 2.4A9 9 0 0 1 21.6 11H13.2V2.4z" />
    </svg>
  );
}

function StopIcon({ name, color }) {
  const common = {
    width: 26,
    height: 26,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  if (name === "map") {
    return (
      <svg {...common}>
        <path d="M12 21s6.5-5.6 6.5-10.2a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21z" />
        <circle cx="12" cy="10.6" r="2" />
      </svg>
    );
  }
  if (name === "plug") {
    return (
      <svg {...common}>
        <path d="M9 3.5v3.5M15 3.5v3.5" />
        <rect x="7" y="7" width="10" height="8" rx="3" />
        <path d="M12 15v5" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 5l7 13H5L12 5z" />
    </svg>
  );
}

function CloudShape({ deep }) {
  return (
    <svg viewBox="0 0 320 230" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        d="M70 128
           C38 128 22 106 38 88
           C18 78 26 48 56 48
           C54 22 90 10 116 34
           C136 12 186 12 206 38
           C236 16 282 36 272 66
           C306 74 312 108 284 122
           C302 146 274 178 236 168
           C218 200 146 204 118 172
           C88 196 42 182 52 154
           C24 152 22 132 50 126
           Z"
        fill={deep ? "#F2C6C2" : "#FFF8F4"}
        stroke={deep ? "#D98993" : "#E8A8A3"}
        strokeWidth="3"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function TimelineCopy({ kicker, lines, extra, featured = false }) {
  return (
    <div className={featured ? "pitch-stop is-next" : "pitch-stop"}>
      <h3 className="display-font">{kicker}</h3>
      <Lines items={lines} />
      {extra ? <p className="pitch-extra">{extra}</p> : null}
    </div>
  );
}

const NEXT_EXTRA =
  "Next, we build a grid API and forecast, so agents can schedule flexible chores within rules the user approves.";

export default function HackathonPitch() {
  return (
    <div className="pitch-root max-w-5xl mx-auto px-6 pb-16">
      <style>{`
        .pitch-root { display: flex; flex-direction: column; gap: 1.75rem; }
        .pitch-root .pitch-block {
          scroll-margin-top: 1.25rem;
          background: linear-gradient(160deg, #FFF9F5 0%, #F1EDE4 55%, #EDE6DA 100%);
          border: 2px solid rgba(242, 198, 194, 0.45);
          box-shadow: 0 18px 40px rgba(58, 58, 50, 0.06);
          text-align: left;
        }
        .pitch-root h2,
        .pitch-root h3 {
          text-align: left;
          margin-left: 0;
          margin-right: 0;
          color: #3A3A32;
          font-style: normal;
          text-shadow: none;
        }
        .pitch-root h2 {
          line-height: 1.15;
          margin-bottom: 0;
          font-family: Fredoka, sans-serif;
        }
        .pitch-root a:focus-visible {
          outline: 2px solid #4F6B3A;
          outline-offset: 3px;
          border-radius: 4px;
        }
        .pitch-nav {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          list-style: none;
          padding: 0;
          margin: 0 0 0.25rem;
        }
        .pitch-nav a {
          display: inline-block;
          border-radius: 999px;
          padding: 0.4rem 0.8rem;
          font-size: 0.78rem;
          font-weight: 800;
          text-decoration: none;
          background: rgba(250, 246, 240, 0.9);
          border: 1.5px solid rgba(143, 168, 118, 0.3);
          color: #6b6358;
        }
        .pitch-nav a:hover { color: #7A3B36; }
        .pitch-lead {
          margin: 0.75rem 0 0;
          max-width: 44rem;
          font-size: 1rem;
          font-weight: 700;
          line-height: 1.55;
          color: #57534e;
        }
        .pitch-people {
          display: grid;
          gap: 1.25rem;
          margin-top: 1.5rem;
        }
        @media (min-width: 720px) {
          .pitch-people { grid-template-columns: 1fr 1fr; }
        }
        .pitch-person {
          overflow: hidden;
          border-radius: 1.5rem;
          border: 2px solid #F2C6C2;
          background: linear-gradient(180deg, #FFF8F4 0%, #F8E0E2 100%);
          box-shadow: 0 12px 28px rgba(122, 59, 54, 0.08);
        }
        .pitch-person img {
          width: 100%;
          aspect-ratio: 1;
          object-fit: cover;
          display: block;
          margin: 0;
        }
        .pitch-person-body { padding: 1rem 1.1rem 1.2rem; text-align: center; }
        .pitch-person h3 {
          text-align: center;
          font-size: 1.35rem;
          margin: 0;
        }
        .pitch-role {
          margin: 0.15rem 0 0;
          font-size: 0.92rem;
          font-weight: 800;
          color: #6b6358;
        }
        .pitch-links {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.35rem 0.85rem;
          list-style: none;
          padding: 0;
          margin: 0.75rem 0 0;
        }
        .pitch-links a { color: #7A3B36; font-size: 0.92rem; }
        .pitch-arms, .pitch-measures {
          list-style: none;
          padding: 0;
          margin: 1rem 0 0;
          display: grid;
          gap: 0.75rem;
        }
        @media (min-width: 720px) {
          .pitch-arms { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        .pitch-arms li, .pitch-callout, .pitch-measures {
          background: rgba(250, 246, 240, 0.85);
          border: 1.5px solid rgba(143, 168, 118, 0.22);
          border-radius: 1rem;
        }
        .pitch-arms li { padding: 1rem; }
        .pitch-arms strong {
          display: block;
          font-family: Fredoka, sans-serif;
          font-size: 0.8rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #7A3B36;
          margin-bottom: 0.35rem;
        }
        .pitch-arms p, .pitch-measures li, .pitch-callout p {
          margin: 0;
          font-size: 0.95rem;
          font-weight: 700;
          line-height: 1.45;
          color: #44403c;
        }
        .pitch-measures { padding: 1rem 1rem 1rem 0.4rem; }
        .pitch-measures li {
          display: flex;
          gap: 0.7rem;
          padding: 0.35rem 0.6rem;
          background: none;
          border: none;
        }
        .pitch-measures li::before {
          content: "";
          width: 7px;
          height: 7px;
          margin-top: 0.45rem;
          border-radius: 999px;
          background: #8FA876;
          flex: none;
        }
        .pitch-callout { margin-top: 1rem; padding: 1rem 1.1rem; }
        .pitch-callout h3 { font-size: 1.15rem; margin: 0 0 0.35rem; }
        .pitch-question {
          margin: 1.25rem 0 0;
          padding: 1.1rem 1.2rem;
          border-radius: 1.25rem;
          background: rgba(242, 198, 194, 0.38);
          border: 2px solid #F2C6C2;
          font-family: Fredoka, sans-serif;
          font-size: clamp(1.25rem, 2.4vw, 1.7rem);
          font-weight: 600;
          line-height: 1.3;
          color: #7A3B36;
        }
        .pitch-example {
          margin: 1rem 0 0;
          padding: 1rem 1.15rem;
          border-radius: 1.25rem;
          background: #FFF8F4;
          border: 2px dashed #E8A8A3;
        }
        .pitch-example p {
          margin: 0.3rem 0 0;
          font-family: Fredoka, sans-serif;
          font-size: 1.2rem;
          line-height: 1.35;
          color: #7A3B36;
        }
        .pitch-road-desktop { display: none; }
        .pitch-road-stack {
          list-style: none;
          padding: 0;
          margin: 1.25rem 0 0;
          display: grid;
          gap: 0.85rem;
        }
        .pitch-road-stack > li { min-width: 0; }
        .pitch-stop {
          background: rgba(250, 246, 240, 0.88);
          border: 1.5px solid rgba(143, 168, 118, 0.22);
          border-radius: 1.15rem;
          padding: 1rem 1.05rem;
          min-width: 0;
        }
        .pitch-stop.is-next {
          background: rgba(242, 198, 194, 0.32);
          border-color: #E8A8A3;
        }
        .pitch-stop h3, .pitch-road-stack h3 {
          font-size: 1.25rem;
          margin: 0;
        }
        .pitch-lines {
          list-style: none;
          padding: 0;
          margin: 0.65rem 0 0;
        }
        .pitch-lines li {
          position: relative;
          padding-left: 0.95rem;
          margin-top: 0.4rem;
          font-size: 0.92rem;
          font-weight: 700;
          line-height: 1.45;
          color: #44403c;
        }
        .pitch-lines li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.5rem;
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: #C9634B;
        }
        .pitch-extra, .pitch-fine {
          margin: 0.75rem 0 0;
          font-size: 0.92rem;
          font-weight: 700;
          line-height: 1.5;
          color: #57534e;
        }
        .pitch-fine { font-size: 0.82rem; }
        @media (min-width: 840px) {
          .pitch-road-stack { display: none; }
          .pitch-road-desktop { display: block; margin-top: 0.5rem; }
          .pitch-road-top, .pitch-road-bottom {
            display: grid;
            grid-template-columns: 1fr 1.05fr 1fr;
            gap: 0.85rem;
            align-items: start;
          }
          .pitch-road-top .pitch-stop { text-align: center; }
          .pitch-road-top .pitch-stop h3,
          .pitch-road-bottom .pitch-stop h3 { text-align: center; }
          .pitch-road-top .pitch-lines li,
          .pitch-road-bottom .pitch-lines { text-align: left; }
          .pitch-wave {
            position: relative;
            height: 118px;
            margin: 0.35rem 0 0.15rem;
          }
          .pitch-wave > svg {
            position: absolute;
            inset: 18px 6% 0;
            width: 88%;
            height: 92px;
            overflow: visible;
          }
          .pitch-node svg {
            position: static;
            width: 26px;
            height: 26px;
          }
          .pitch-nodes {
            position: absolute;
            inset: 0 4%;
            pointer-events: none;
          }
          .pitch-node {
            position: absolute;
            top: 38px;
            width: 58px;
            height: 58px;
            margin-left: -29px;
            border-radius: 999px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #FFF8F4;
            border: 3px solid #F2C6C2;
            box-shadow: 0 8px 16px rgba(122, 59, 54, 0.12);
          }
          .pitch-node.now { left: 8%; }
          .pitch-node.next {
            left: 50%;
            top: 0;
            width: 74px;
            height: 74px;
            margin-left: -37px;
            background: #7A3B36;
            border-color: #6A312D;
          }
          .pitch-node.later { left: 92%; }
        }
        .pitch-money {
          display: grid;
          gap: 0.8rem;
          margin-top: 1.25rem;
          list-style: none;
          padding: 0;
        }
        .pitch-money > li { display: flex; min-width: 0; }
        .pitch-money article { flex: 1; }
        @media (min-width: 980px) {
          .pitch-money {
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 0.55rem;
            align-items: stretch;
          }
        }
        .pitch-money article {
          min-width: 0;
          border-radius: 1.25rem;
          padding: 0.95rem 0.85rem 1.05rem;
          background: linear-gradient(180deg, #FFF8F4 0%, #F6D5D2 100%);
          border: 2px solid #F2C6C2;
          text-align: center;
        }
        .pitch-money article.is-focus {
          background: #7A3B36;
          border-color: #6A312D;
        }
        .pitch-money h3 {
          font-size: 1rem;
          margin: 0.55rem 0 0;
          text-align: center;
          line-height: 1.25;
        }
        .pitch-money article.is-focus h3,
        .pitch-money article.is-focus p { color: #FFF8F4; }
        .pitch-money article p {
          margin: 0.45rem 0 0;
          font-size: 0.84rem;
          font-weight: 700;
          line-height: 1.4;
          color: #44403c;
        }
        .pitch-icon {
          width: 36px;
          height: 36px;
          margin: 0 auto;
          border-radius: 0.7rem;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 248, 244, 0.7);
        }
        .pitch-money article.is-focus .pitch-icon { background: rgba(255, 248, 244, 0.16); }
        .pitch-clouds {
          list-style: none;
          padding: 0;
          margin: 1.25rem 0 0;
          display: grid;
          gap: 0.35rem 0.5rem;
          grid-template-columns: 1fr;
        }
        @media (min-width: 640px) {
          .pitch-clouds { grid-template-columns: 1fr 1fr; }
        }
        @media (min-width: 1024px) {
          .pitch-clouds { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        }
        .pitch-cloud {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 210px;
          padding: 2.7rem 1.45rem 2.15rem;
          text-align: center;
        }
        .pitch-cloud svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: visible;
        }
        .pitch-cloud-copy { position: relative; z-index: 1; max-width: 15rem; }
        .pitch-cloud h3 {
          text-align: center;
          font-size: 1.08rem;
          line-height: 1.2;
          margin: 0;
          color: #6E3038;
        }
        .pitch-cloud h3 span {
          display: block;
          font-size: 0.92rem;
        }
        .pitch-cloud p {
          margin: 0.4rem 0 0;
          font-size: 0.9rem;
          font-weight: 800;
          line-height: 1.35;
          color: #3A3A32;
        }
        .pitch-signoff {
          margin: 0;
          text-align: center;
          font-size: 0.85rem;
          font-weight: 800;
          color: #8a8478;
        }
        .pitch-team-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .pitch-team-head .dcw-sprout-dance {
          width: 72px;
          height: auto;
          margin: 0;
          flex: none;
        }
      `}</style>

      <nav aria-label="Hackathon pitch sections">
        <ul className="pitch-nav">
          {NAV.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <Card id="meet-team-rosa" label="Meet Team Rosa">
        <div className="pitch-team-head">
          <div>
            <Eyebrow color="#7A3B36">Draki Pink Hackathon</Eyebrow>
            <h2 className="display-font text-3xl sm:text-4xl font-semibold">
              Meet Team <span style={{ color: "#7A3B36" }}>Rosa</span>
            </h2>
          </div>
          <img src="/pixel_sprout_dancing.gif" alt="" className="dcw-sprout-dance" />
        </div>
        <p className="pitch-lead" style={{ color: "#7A3B36" }}>
          Rosa means pink in Spanish.
        </p>
        <div className="pitch-people">
          <article className="pitch-person">
            <img
              src="/sprout/marissa.jpg"
              alt="Portrait of Marissa Curry, co-builder of Sprout"
              width="1200"
              height="960"
              style={{ objectPosition: "center 22%" }}
            />
            <div className="pitch-person-body">
              <h3 className="display-font font-bold">Marissa Curry</h3>
              <p className="pitch-role">Co-builder</p>
              <PersonLinks links={MARISSA_LINKS} />
            </div>
          </article>
          <article className="pitch-person">
            <img
              src="/sprout/sarthak.jpg"
              alt="Sarthak Chauhan, co-builder of Sprout, smiling outdoors with a canyon behind him"
              width="800"
              height="800"
              style={{ objectPosition: "62% 30%" }}
            />
            <div className="pitch-person-body">
              <h3 className="display-font font-bold">Sarthak Chauhan</h3>
              <p className="pitch-role">Co-builder</p>
              <PersonLinks links={SARTHAK_LINKS} />
            </div>
          </article>
        </div>
      </Card>

      <Card id="app-status" label="App status">
        <Eyebrow>SwiftUI iPhone app</Eyebrow>
        <h2 className="display-font text-3xl sm:text-4xl font-semibold">App status</h2>
        <p className="pitch-lead">
          The grid → chore plan → map flow is tested on the iPhone 17 Pro simulator.
          Physical iPhone testing is next. TestFlight is pending Apple Developer Program enrollment.
        </p>
      </Card>

      <Card id="first-pilot" label="The first pilot">
        <Eyebrow color="#7A3B36">The first pilot</Eyebrow>
        <h2 className="display-font text-3xl sm:text-4xl font-semibold">
          From stated intent <span style={{ color: "#4F6B3A" }}>to measured kWh.</span>
        </h2>
        <p className="pitch-lead">
          Help us run the first pilot: a charger partner, a California utility or aggregator, and pilot households.
        </p>
        <p className="pitch-lead">
          CAISO gives regional context. The pilot shows what households actually changed.
        </p>
        <p className="pitch-lead">
          One charger, one California utility territory. Reminder vs. opt-in agent-scheduled charge.
        </p>

        <h3 className="display-font text-xl font-bold mt-6">Three arms</h3>
        <ol className="pitch-arms">
          {ARMS.map((arm, i) => (
            <li key={arm}>
              <strong>0{i + 1}</strong>
              <p>{arm}</p>
            </li>
          ))}
        </ol>

        <h3 className="display-font text-xl font-bold mt-6">After a 2–4 week baseline, we measure</h3>
        <ul className="pitch-measures">
          {MEASURES.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="pitch-lead">
          A lower bill alone isn’t enough, because bills swing with weather, rate changes and billing cycles.
          Savings sit on top of measured kWh shifted.
        </p>

        <div className="pitch-callout">
          <h3 className="display-font font-bold">Partners</h3>
          <p>
            A charger maker with an API and a utility, or a property operator as an alternative.
          </p>
        </div>
        <div className="pitch-callout">
          <h3 className="display-font font-bold">How a data center could support it</h3>
          <p>
            A data center in the territory could sponsor it or share its load schedule, without claiming households offset its load.
          </p>
        </div>
        <p className="pitch-question">
          How much more load moves when a household can delegate the decision?
        </p>
      </Card>

      <Card id="grid-surge-alerts" label="Grid surge alerts">
        <Eyebrow color="#7A3B36">Reminder group</Eyebrow>
        <h2 className="display-font text-3xl sm:text-4xl font-semibold">Grid surge alerts</h2>
        <p className="pitch-lead">
          Grid surge alerts are the reminder group. They are opt-in, rare, and actionable.
          We only ping when demand is spiking and a cheaper window is coming.
        </p>
        <div className="pitch-example">
          <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: "#8a8478", fontFamily: "Nunito, sans-serif" }}>
            Example
          </p>
          <p>Grid is near peak, your dishwasher can wait until 9:30.</p>
        </div>
        <p className="pitch-lead">They pair with California Flex Alerts.</p>
      </Card>

      <Card id="sprout-timeline" label="Where Sprout goes next">
        <Eyebrow>Now, next, later</Eyebrow>
        <h2 className="display-font text-3xl sm:text-4xl font-semibold">
          Where Sprout <span style={{ color: "#4F6B3A" }}>goes next</span>
        </h2>

        <ol className="pitch-road-stack">
          <li>
            <TimelineCopy kicker="Now · live" lines={NOW} />
          </li>
          <li>
            <TimelineCopy kicker="Next" lines={NEXT} extra={NEXT_EXTRA} featured />
          </li>
          <li>
            <TimelineCopy kicker="Later" lines={LATER} />
          </li>
        </ol>

        <div className="pitch-road-desktop">
          <div className="pitch-road-top">
            <div />
            <TimelineCopy kicker="Next" lines={NEXT} extra={NEXT_EXTRA} featured />
            <div />
          </div>
          <div className="pitch-wave" aria-hidden="true">
            <svg viewBox="0 0 600 120" preserveAspectRatio="none">
              <path
                d="M16 96 C 130 96, 170 28, 300 28 C 430 28, 470 96, 584 96"
                fill="none"
                stroke="#F2C6C2"
                strokeWidth="26"
                strokeLinecap="round"
              />
              <path
                d="M16 96 C 130 96, 170 28, 300 28 C 430 28, 470 96, 584 96"
                fill="none"
                stroke="#FFF8F4"
                strokeWidth="12"
                strokeLinecap="round"
              />
            </svg>
            <div className="pitch-nodes">
              <span className="pitch-node now"><StopIcon name="map" color="#7A3B36" /></span>
              <span className="pitch-node next"><StopIcon name="plug" color="#FFF8F4" /></span>
              <span className="pitch-node later"><StopIcon name="triangle" color="#7A3B36" /></span>
            </div>
          </div>
          <div className="pitch-road-bottom">
            <TimelineCopy kicker="Now · live" lines={NOW} />
            <div />
            <TimelineCopy kicker="Later" lines={LATER} />
          </div>
        </div>
        <p className="pitch-fine">No dates are committed.</p>
      </Card>

      <Card id="ways-to-make-money" label="Potential ways to make money">
        <p className="text-sm font-extrabold tracking-widest mb-2" style={{ color: "#7A3B36" }}>
          PLAN
        </p>
        <h2 className="display-font text-3xl sm:text-4xl font-semibold">
          Potential ways to <span style={{ color: "#4F6B3A" }}>make money</span>
        </h2>
        <p className="pitch-lead">No prices are set yet.</p>
        <ol className="pitch-money">
          {MONEY.map((stage) => (
            <li key={stage.title}>
              <article className={stage.focus ? "is-focus" : undefined}>
                <div className="pitch-icon">
                  <MiniIcon name={stage.icon} color={stage.focus ? "#FFF8F4" : "#7A3B36"} />
                </div>
                <h3 className="display-font font-bold">{stage.title}</h3>
                <p>{stage.body}</p>
              </article>
            </li>
          ))}
        </ol>
      </Card>

      <Card id="grid-words" label="Grid words, in plain English">
        <h2 className="display-font text-3xl sm:text-4xl font-semibold">
          Grid words, <span style={{ color: "#4F6B3A" }}>in plain English</span>
        </h2>
        <ul className="pitch-clouds">
          {TERMS.map((term) => (
            <li key={term.title} className="pitch-cloud">
              <CloudShape deep={term.deep} />
              <div className="pitch-cloud-copy">
                <h3 className="display-font font-bold">
                  {term.title}
                  {term.note ? <span>{term.note}</span> : null}
                </h3>
                <p>{term.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <p className="pitch-signoff">Marissa Curry · Draki Pink Hackathon</p>
    </div>
  );
}
