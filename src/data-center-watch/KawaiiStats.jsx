import { useEffect, useState } from "react";

const RING_R = 36;
const RING_C = 2 * Math.PI * RING_R;

function formatStat(kind, value) {
  if (kind === "percent") return `${value.toFixed(1)}%`;
  if (kind === "money") return `$${value.toFixed(2)}`;
  return String(Math.round(value));
}

function CountValue({ shown, kind, to, exact }) {
  const [text, setText] = useState(exact);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!shown || reduce) {
      setText(exact);
      return undefined;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      const eased = 1 - (1 - t) ** 3;
      setText(formatStat(kind, to * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
      else setText(exact);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shown, kind, to, exact]);

  return text;
}

function SproutFace({ resting = false }) {
  return (
    <svg className="kawaii-char" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <ellipse cx="40" cy="68" rx="16" ry="4" fill="#e7c3d4" />
      <path d="M40 62c-2 0-3-8-3-14h6c0 6-1 14-3 14z" fill="#7dba6a" />
      <path d="M37 40c-14-2-18-16-10-22 8 2 12 12 10 22z" fill="#8ed07a" />
      <path d="M43 40c14-2 18-16 10-22-8 2-12 12-10 22z" fill="#63a85a" />
      <circle cx="40" cy="46" r="16" fill="#fff6ea" stroke="#6a3148" strokeWidth="2" />
      <circle cx="34" cy="45" r="2" fill="#391526" />
      <circle cx="46" cy="45" r="2" fill="#391526" />
      {resting ? (
        <path d="M33 44c2 2 3 2 5 0M43 44c2 2 3 2 5 0" fill="none" stroke="#391526" strokeWidth="1.6" strokeLinecap="round" />
      ) : null}
      <path d="M34 51c2.2 2.4 9.8 2.4 12 0" fill="none" stroke="#92204e" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="30" cy="50" r="2.2" fill="#f4a6c1" />
      <circle cx="50" cy="50" r="2.2" fill="#f4a6c1" />
    </svg>
  );
}

function SunFace() {
  return (
    <svg className="kawaii-char" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <g fill="#ffd56a" stroke="#a15a12" strokeWidth="2" strokeLinecap="round">
        <path d="M40 8v8M40 64v8M8 40h8M64 40h8M16 16l6 6M58 58l6 6M64 16l-6 6M22 58l-6 6" />
      </g>
      <circle cx="40" cy="40" r="16" fill="#ffe7a3" stroke="#a15a12" strokeWidth="2" />
      <circle cx="34" cy="38" r="2" fill="#391526" />
      <circle cx="46" cy="38" r="2" fill="#391526" />
      <path d="M34 46c2.2 2.2 9.8 2.2 12 0" fill="none" stroke="#92204e" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="30" cy="44" r="2.1" fill="#f4a6c1" />
      <circle cx="50" cy="44" r="2.1" fill="#f4a6c1" />
    </svg>
  );
}

function BoltFace() {
  return (
    <svg className="kawaii-char" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <path d="M46 8 18 44h16L30 72l32-40H44z" fill="#ffe08a" stroke="#a15a12" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="38" cy="40" r="1.8" fill="#391526" />
      <circle cx="48" cy="40" r="1.8" fill="#391526" />
      <path d="M38 46c1.6 1.6 6.4 1.6 8 0" fill="none" stroke="#92204e" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function HouseFace() {
  return (
    <svg className="kawaii-char" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <ellipse cx="40" cy="70" rx="22" ry="4" fill="#e7c3d4" />
      <path d="M12 38 40 16l28 22" fill="#ee6591" stroke="#6a3148" strokeWidth="2" strokeLinejoin="round" />
      <rect x="20" y="38" width="40" height="28" rx="4" fill="#fff6ea" stroke="#6a3148" strokeWidth="2" />
      <rect x="35" y="50" width="10" height="16" rx="2" fill="#92204e" />
      <circle cx="32" cy="48" r="1.6" fill="#391526" />
      <circle cx="48" cy="48" r="1.6" fill="#391526" />
      <path d="M33 53c1.4 1.4 5.2 1.4 6.6 0" fill="none" stroke="#92204e" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="28" cy="52" r="1.8" fill="#f4a6c1" />
    </svg>
  );
}

function BatteryFace() {
  return (
    <svg className="kawaii-char" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <rect x="34" y="12" width="12" height="6" rx="2" fill="#c9a0b4" />
      <rect x="18" y="18" width="44" height="48" rx="10" fill="#fff6ea" stroke="#6a3148" strokeWidth="2" />
      <rect x="24" y="36" width="32" height="22" rx="6" fill="#f7b7d2" />
      <circle cx="34" cy="34" r="1.8" fill="#391526" />
      <circle cx="46" cy="34" r="1.8" fill="#391526" />
      <path d="M34 42c1.8 1.8 10.2 1.8 12 0" fill="none" stroke="#92204e" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

const CHARACTERS = {
  sprout: SproutFace,
  rest: () => <SproutFace resting />,
  sun: SunFace,
  bolt: BoltFace,
  house: HouseFace,
  battery: BatteryFace,
};

function Character({ name }) {
  const Face = CHARACTERS[name];
  return (
    <span className="kawaii-bob">
      <Face />
    </span>
  );
}

export default function KawaiiStats() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = document.getElementById("pg-figures");
    if (!node) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const ringOffset = shown ? RING_C * (1 - 0.137) : RING_C;

  return (
    <section className={`kawaii-board${shown ? " is-shown" : ""}`} id="pg-figures" aria-labelledby="pg-figures-title">
      <h2 id="pg-figures-title">Prince George's County, Maryland, where I'm from.</h2>
      <ul className="kawaii-grid">
        <li className="kawaii-card">
          <div className="kawaii-figure">
            <Character name="sprout" />
            <div className="kawaii-ring-wrap">
              <svg className="kawaii-ring" viewBox="0 0 88 88" aria-hidden="true" focusable="false">
                <circle cx="44" cy="44" r={RING_R} fill="none" stroke="#ffe1f0" strokeWidth="8" />
                <circle
                  cx="44"
                  cy="44"
                  r={RING_R}
                  fill="none"
                  stroke="#92204e"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={RING_C}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 44 44)"
                />
              </svg>
              <p className="kawaii-value">
                <CountValue shown={shown} kind="percent" to={13.7} exact="13.7%" />
              </p>
            </div>
          </div>
          <p className="kawaii-caption">13.7% of our public school students are proficient in math</p>
          <p className="kawaii-note">about half the state rate</p>
        </li>

        <li className="kawaii-card">
          <div className="kawaii-figure">
            <Character name="bolt" />
            <p className="kawaii-value">
              <CountValue shown={shown} kind="mw" to={820} exact="820" />
              <span className="kawaii-unit"> megawatt</span>
            </p>
          </div>
          <p className="kawaii-caption">820-megawatt campus</p>
          <p className="kawaii-note">at the old Landover Mall</p>
        </li>

        <li className="kawaii-card">
          <div className="kawaii-figure">
            <Character name="house" />
            <p className="kawaii-value">
              <CountValue shown={shown} kind="money" to={17.68} exact="$17.68" />
            </p>
          </div>
          <p className="kawaii-caption">$17.68 a month</p>
          <p className="kawaii-note">to a typical Pepco bill in Maryland over two years</p>
        </li>

        <li className="kawaii-card">
          <div className="kawaii-figure">
            <Character name="rest" />
            <p className="kawaii-value is-word">two-year</p>
          </div>
          <p className="kawaii-caption">two-year pause on new projects</p>
        </li>

        <li className="kawaii-card kawaii-compare">
          <p className="kawaii-caption">Maryland is projected to cover</p>
          <div className="kawaii-bar-row">
            <Character name="battery" />
            <div className="kawaii-bar-copy">
              <p className="kawaii-value is-word">8 to 10%</p>
              <p className="kawaii-caption">8 to 10% of key regional grid projects</p>
              <div className="kawaii-track" aria-hidden="true">
                <span className={`kawaii-to${shown ? " is-shown" : ""}`} />
                <span className={`kawaii-from${shown ? " is-shown" : ""}`} />
              </div>
            </div>
          </div>
          <div className="kawaii-bar-row">
            <Character name="sun" />
            <div className="kawaii-bar-copy">
              <p className="kawaii-value">2%</p>
              <p className="kawaii-caption">while causing just 2% of the growth.</p>
              <div className="kawaii-track" aria-hidden="true">
                <span className={`kawaii-fill${shown ? " is-shown" : ""}`} />
              </div>
            </div>
          </div>
          <p className="kawaii-note kawaii-scale">Bars are drawn on a scale that ends at 10%.</p>
        </li>
      </ul>
    </section>
  );
}
