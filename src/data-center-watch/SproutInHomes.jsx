const PLANS = [
  {
    title: "Go-to-market plan",
    file: "go-to-market",
    pages: 2,
    text: "Start with volunteers in California. Compare how much electricity each home uses during peak hours before and during the pilot. Then take the results to a utility or research lab.",
    next: "A Maryland launch would start in Prince George’s County after we add regional grid data from PJM.",
  },
  {
    title: "Data center brokerage",
    file: "data-center-brokerage",
    pages: 3,
    text: "Can a site get enough power, and how soon? A short report could help brokers and developers ask the right questions before they commit to land.",
    next: "Share three sample Silicon Valley site reports with brokers and find out what they’d use again.",
  },
  {
    title: "Monetizing Sprout",
    file: "monetizing-sprout",
    pages: 1,
    text: "Keep the public map free. Explore paid utility pilots, research grants, community reports and a weekly newsletter to fund the work behind it.",
    next: "Test demand for a Northern Virginia market brief. The prices in these drafts are estimates.",
  },
];

function PixelHouse() {
  return (
    <svg className="sp-house" viewBox="0 0 340 198" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      <defs>
        <g id="sp-cloud" fill="#fff9fa">
          <path d="M0 16h8V8h12V0h20v8h12v8h8v8H0z" />
        </g>
        <g id="sp-tree">
          <path fill="#954960" d="M18 52h8v40h-8z" />
          <path fill="#397149" d="M16 0h12v8h6v12h6v16h4v24h-8v8H8v-8H0V36h4V20h6V8h6z" />
          <path fill="#8acb65" d="M16 4h10v12h6v16h4v22h-6v6H10v-6H4V38h4V22h6V10h2z" />
          <path fill="#c2ec79" d="M16 14h4v10h-4v12h-4v-8h2V18h2z" />
        </g>
        <g id="sp-flower">
          <path d="M4 8h3v8H4zM0 10h4v3H0z" fill="#306839" />
          <path d="M3 0h4v3h3v4H7v3H3V7H0V3h3z" fill="#fff8ec" />
          <path d="M3 3h4v4H3z" fill="#f08b42" />
        </g>
      </defs>
      <path fill="#ffcb65" d="M259 15h24v5h9v8h6v23h-6v8h-9v5h-24v-5h-9v-8h-5V28h5v-8h9z" />
      <use href="#sp-cloud" x="12" y="44" />
      <use href="#sp-cloud" x="265" y="46" />
      <use href="#sp-cloud" transform="translate(82 12) scale(.68)" />
      <path d="M2 175h16v-8h48v-6h216v6h37v8h15v8H2z" fill="#73b568" />
      <path d="M10 183h318v6H10zM40 189h250v5H40z" fill="#417847" />
      <path d="M30 176h285v7H30z" fill="#b5df75" />
      <use href="#sp-tree" x="37" y="82" />
      <use href="#sp-tree" transform="translate(269 100) scale(.8)" />
      <path d="M86 91h161v85H86z" fill="#79314e" />
      <path d="M92 95h149v75H92z" fill="#fff3d7" />
      <path d="M92 95h149v13H92z" fill="#ffc8ae" />
      <path d="M206 35h22v46h-22zM202 27h30v10h-30z" fill="#79314e" />
      <path d="M211 36h12v30h-12z" fill="#fd8f91" />
      <path fill="#79314e" d="M66 90h12V78h16V66h16V54h16V42h16V30h16V18h18v12h16v12h16v12h16v12h16v12h16v12h12v12H66z" />
      <path fill="#ee6591" d="M79 90h6v-7h16V71h16V59h16V47h16V35h16V24h6v11h15v12h16v12h16v12h16v12h16v7h6v6H79z" />
      <path d="M113 80h12v5h-12zM137 61h13v5h-13zM199 76h12v5h-12zM162 48h9v5h-9z" fill="#ffb9cb" />
      <path d="M105 115h62v44h-62zM184 112h40v58h-40z" fill="#79314e" />
      <path d="M110 120h52v34h-52z" fill="#f9da8b" />
      <path d="M189 117h30v53h-30z" fill="#ff9cb0" />
      <path d="M195 123h18v12h-18zM210 145h5v5h-5z" fill="#79314e" />
      <path d="M101 155h70v6h-70z" fill="#b85863" />
      <image href="/images/sprout-app/sprout-mascot.png" x="121" y="109" width="29" height="46" style={{ imageRendering: "pixelated" }} />
      <path d="M187 176h35v6h-35zM179 184h51v5h-51z" fill="#ffdda6" />
      {[25, 76, 116, 149, 256, 307].map((x, i) => (
        <use key={x} href="#sp-flower" x={x} y={i % 2 ? 164 : 170} />
      ))}
    </svg>
  );
}

export default function SproutInHomes({ onJoin }) {
  return (
    <section className="sp-homes" aria-labelledby="homes-title">
      <div className="sp-homes-intro">
        <div>
          <h1 id="homes-title">Let’s get Sprouts in homes</h1>
          <p>
            Imagine a little Sprout on your kitchen counter that tells you when to run the dishwasher or charge your car. The web planner is live. The display and smart plug are still in development.
          </p>
          <button className="sprout-action" type="button" onClick={onJoin}>
            Join the hardware waitlist <span aria-hidden="true">→</span>
          </button>
        </div>
        <PixelHouse />
      </div>
      <header className="sp-plan-heading">
        <h2>How we’ll get there</h2>
        <p>Three working drafts by Marissa Curry</p>
      </header>
      <div className="sp-plan-grid">
        {PLANS.map((plan, index) => {
          const href = `/sprout/plans/${plan.file}.pdf`;
          return (
            <article className="sp-plan" key={plan.file}>
              <div className="sp-plan-meta">
                <span aria-hidden="true">0{index + 1}</span>
                <span>PDF · {plan.pages} {plan.pages === 1 ? "page" : "pages"}</span>
              </div>
              <h3>{plan.title}</h3>
              <p>{plan.text}</p>
              <p>
                <strong>{index === 0 ? "Looking ahead" : "First test"}</strong> {plan.next}
              </p>
              <div className="sp-plan-actions">
                <a href={href} target="_blank" rel="noopener" aria-label={`Read ${plan.title} PDF in a new tab`}>
                  Read PDF <span aria-hidden="true">↗</span>
                </a>
                <a href={href} download aria-label={`Download ${plan.title} PDF`}>
                  Download <span aria-hidden="true">↓</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
      <p className="sp-homes-note">
        Sprout estimates regional grid stress. A site report would still need utility confirmation of available power and connection timing. The map doesn’t measure individual data centers’ electricity use.
      </p>
    </section>
  );
}
