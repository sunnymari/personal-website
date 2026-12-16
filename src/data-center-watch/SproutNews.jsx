const LINKEDIN_POST = "https://www.linkedin.com/posts/check-out-what-marissa-curry-is-building-share-7514428618500952064-g3PL/";
const LINKEDIN_EMBED = "https://www.linkedin.com/embed/feed/update/urn:li:share:7514344020152627201?collapsed=1";

export default function SproutNews() {
  return (
    <section aria-labelledby="news-title" className="sp-news">
      <h1 id="news-title">
        <img src="/images/sprout-app/sprout-mascot.png" alt="" width="34" height="52" />
        Sprout in the News
      </h1>
      <article className="sp-feature">
        <div className="sp-story">
          <time dateTime="2026-10-09">October 9, 2026</time>
          <h2>From Scratch to SF Tech Week</h2>
          <p>
            Marissa Curry made her first game in fifth grade using Scratch. At Autodesk’s Women in Game Dev event, she shared her art and introduced Sprout, a tool that helps households decide when to use electricity.
          </p>
          <figure>
            <blockquote cite={LINKEDIN_POST}>“Check out what Marissa Curry is building! 🌱”</blockquote>
            <figcaption>GLITCHED – Women in Game Dev</figcaption>
          </figure>
          <a className="sprout-action" href={LINKEDIN_POST} target="_blank" rel="noopener noreferrer">
            Read on LinkedIn <span aria-hidden="true">↗</span>
          </a>
        </div>
        <iframe
          className="sp-news-photos"
          title="Marissa Curry’s four photos from SF Tech Week on LinkedIn"
          src={LINKEDIN_EMBED}
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </article>
    </section>
  );
}
