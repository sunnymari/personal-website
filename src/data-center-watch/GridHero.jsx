import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";

const GridScene = lazy(() => import("./GridScene.jsx"));

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const tones = {
  low: "#b7f2c6",
  rising: "#ffe3a4",
  peak: "#ffc3dd",
};

export default function GridHero({ live, status, state, onPlan }) {
  const viewport = useRef(null);
  const [visible, setVisible] = useState(false);
  const [allowsMotion, setAllowsMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const animate = allowsMotion && !paused;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setAllowsMotion(!motion.matches);
    updateMotion();
    motion.addEventListener("change", updateMotion);

    const square = viewport.current;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .1 });
    observer.observe(square);
    return () => {
      motion.removeEventListener("change", updateMotion);
      observer.disconnect();
    };
  }, []);

  const percent = live?.pctOfPeak ?? state.demoLoad;
  const loading = status === "loading";
  const color = tones[state.key];
  const load = loading ? 0 : Math.min(1, Math.max(0, percent / 100));
  const caption = status === "live" ? "Live CAISO" : status === "cached" ? "Last CAISO reading" : loading ? "Connecting" : "Demo mode";

  return (
    <section className="sprout-hero" aria-labelledby="sprout-headline">
      <div className="sprout-hero-copy">
        <div className="sprout-hero-intro">
          <span className="sprout-mascot">
            <img src={animate && visible ? "/pixel_sprout_dancing.gif" : "/images/sprout-app/sprout-mascot.png"} alt="" width="64" height="64" />
          </span>
          <p className="sprout-hero-kicker">California grid outlook</p>
        </div>
        <h1 id="sprout-headline">Find a better time to use power.</h1>
        <p>See grid demand, explore data center hubs, and plan when to charge or run an appliance.</p>
        <div className="sprout-hero-actions">
          <button type="button" className="sprout-action" onClick={onPlan}>Plan my energy use <span aria-hidden="true">↗</span></button>
          <a className="sprout-hero-link" href="#sprout-map">Explore the grid <span aria-hidden="true">↓</span></a>
        </div>
      </div>

      <figure className="sprout-grid-stage" ref={viewport} style={{ "--grid-color": color }}>
        <div className="sprout-scene-fallback" aria-hidden="true">
          <span /><span /><span />
        </div>
        {visible && (
          <div className="sprout-grid-canvas" aria-hidden="true">
            <SceneBoundary>
              <Suspense fallback={null}>
                <GridScene load={load} color={color} animate={animate} />
              </Suspense>
            </SceneBoundary>
          </div>
        )}

        {allowsMotion && visible && (
          <button
            type="button"
            className="sprout-motion"
            aria-label={paused ? "Play animations" : "Pause animations"}
            onClick={() => setPaused(value => !value)}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              {paused ? <path d="M5 2.9 13 8l-8 5.1z" /> : <path d="M4 3h2.5v10H4zm5.5 0H12v10H9.5z" />}
            </svg>
          </button>
        )}

        <figcaption className="sprout-grid-caption">
          <div className="sprout-stage-heading">
            <span>Grid load</span>
            <span className="sprout-stage-status" role="status">{caption}</span>
          </div>
          <div className="sprout-stage-value">
            <strong>{loading ? "—" : `${percent}%`}</strong>
            <span>{live ? "of forecast peak" : loading ? "Waiting for demand data" : "illustrative grid load"}</span>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}
