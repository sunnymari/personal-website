import { useEffect, useRef } from "react";

const SCREENS = [
  {
    file: "iphone-grid.webp",
    width: 414,
    label: "iPhone grid screen",
    title: "Check the grid price",
    description: "See Low, Medium, or High for California’s wholesale grid price.",
    alt: "Sprout’s Now screen on iPhone showing a Medium price and grid demand.",
  },
  {
    file: "iphone-guide.webp",
    width: 414,
    label: "iPhone guide",
    title: "Meet your little guide",
    description: "Swipe or tap through the guide to plan laundry, dishes, or EV charging.",
    alt: "Sprout’s pixel mascot walks through Meet, Plan, and Save, with Charge my car selected.",
  },
  {
    file: "ipad-grid.webp",
    width: 675,
    label: "iPad grid screen",
    title: "Take a look on iPad",
    description: "See price and demand together, with shortcuts to plan a chore or set a reminder.",
    alt: "Sprout on iPad shows grid price, demand, and matching raspberry buttons for appliance planning and reminders.",
  },
];

export default function SproutAppPreview() {
  const teamSection = useRef(null);

  useEffect(() => {
    if (window.location.hash === "#meet-the-team") {
      teamSection.current?.scrollIntoView();
    }
  }, []);

  return (
    <main className="sprout-app-preview">
      <div className="sprout-app-preview__content">
        <nav className="sprout-app-preview__nav" aria-label="Sprout preview">
          <a className="sprout-preview-button sprout-preview-button--secondary" href="/sprout">
            <span aria-hidden="true">←</span> Sprout web dashboard
          </a>
          <a className="sprout-preview-button sprout-preview-button--secondary" href="#meet-the-team">
            Meet the team <span aria-hidden="true">↓</span>
          </a>
        </nav>

        <div className="sprout-app-preview__intro">
          <h1>Sprout for <span>iPhone and iPad</span></h1>
          <p>
            Meet the little sprout who helps you read the grid and find a better
            time to run your appliances.
          </p>
        </div>

        <ul className="sprout-app-preview__gallery" aria-label="App screenshots">
          {SCREENS.map((screen) => {
            const src = `/images/sprout-app/${screen.file}`;
            return (
              <li key={screen.file}>
                <figure>
                  <a className="sprout-app-preview__screen" href={src} aria-label={`View full-size ${screen.label} screenshot`}>
                    <img src={src} width={screen.width} height={900} alt={screen.alt} />
                  </a>
                  <figcaption>
                    <h2>{screen.title}</h2>
                    <p>{screen.description}</p>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>

        <section className="sprout-app-preview__coverage" aria-labelledby="sprout-coverage">
          <h2 id="sprout-coverage">Why California first?</h2>
          <p>
            Sprout uses public CAISO data for its live grid readings. The price
            tier reflects the wholesale grid price, and your utility plan sets
            what you pay at home. You can also explore a U.S. data center
            directory and read an energy fact of the day in the app.
          </p>
        </section>

        <section ref={teamSection} className="sprout-app-preview__team" id="meet-the-team" aria-labelledby="sprout-team-heading">
          <h2 id="sprout-team-heading">Meet Team Rosa</h2>
          <div className="sprout-app-preview__people">
            <article className="sprout-app-preview__person">
              <img src="/images/sprout-app/marissa-greenhouse.webp" width="720" height="960"
                alt="Marissa Curry in a lab coat in the greenhouse" loading="lazy" />
              <div>
                <h3>Marissa Curry</h3>
                <p>Co-builder</p>
                <a className="sprout-preview-button sprout-preview-button--secondary" href="/about">
                  About Marissa
                </a>
              </div>
            </article>
            <article className="sprout-app-preview__person">
              <img src="/images/sprout-app/sarthak-chauhan.webp" width="480" height="480"
                alt="Sarthak Chauhan" loading="lazy" />
              <div>
                <h3>Sarthak Chauhan</h3>
                <p>Co-builder</p>
                <a className="sprout-preview-button sprout-preview-button--secondary" href="https://github.com/sarthak0699">
                  Sarthak on GitHub
                </a>
              </div>
            </article>
          </div>
          <div className="sprout-app-preview__story">
            <div>
              <h3>Why I built Sprout</h3>
              <p>
                I grew up in Maryland and worked on FDA research into hydroponics
                and aquaponics in college. When my hometown said no to a data
                center, I wanted a plain-language explanation of what it would
                mean for our community and the grid.
              </p>
              <p>
                I’m a software engineer at CoStar (Homes.com), and I study the
                grid at UC Berkeley. I started Sprout to make it easier for
                households to understand where their power goes and decide when
                to run the things they use every day.
              </p>
              <p className="sprout-app-preview__byline">Marissa Curry</p>
            </div>
            <figure>
              <img src="/images/sprout-app/marissa-goat.webp" width="720" height="960"
                alt="Marissa holding a young goat" loading="lazy" />
              <figcaption>Marissa’s Maryland farm roots</figcaption>
            </figure>
          </div>
        </section>
      </div>
    </main>
  );
}
