import KawaiiStats from "./KawaiiStats.jsx";

export default function AboutMe() {
  return (
    <article className="sp-about" id="about" aria-labelledby="sp-about-heading">
      <header className="sp-about-intro">
        <div>
          <p className="sp-about-byline">About me · Marissa Curry</p>
          <h1 id="sp-about-heading">Why I built Sprout</h1>
          <p>
            "Adapt or perish." The phrase, often credited to science fiction writer H.G. Wells, echoes a line commonly attributed to Charles Darwin, the father of evolution: "It is not the strongest of the species that survives... but the one most adaptable to change."
          </p>
        </div>
        <img
          src="/images/sprout-app/marissa-greenhouse.webp"
          width="720"
          height="960"
          alt="Marissa Curry in a lab coat among greenhouse plants"
        />
      </header>
      <div className="sp-about-essay">
        <p>
          167 years after On the Origin of Species, that idea still holds. But today we are not adapting to the weather or other outside forces. We are adapting to our own creation: technology. From the discovery of fire to the first bronze sword to the wheel, each invention led to the Industrial Revolution, and from there to the grid that now has to power AI.
        </p>
        <p>
          The Industrial Revolution began in Great Britain around 1760. Most historians date it from about 1760 to about 1840, and it spread to the rest of Europe and the U.S. in the early 1800s, roughly 266 years ago, as of 2026. Then came electric light and power stations (1879–1882, Thomas Edison): Edison's Pearl Street Station in New York (1882) was one of the first central power plants, the start of the electric grid. 266 years later, the grid is the subject of discussion, but the same technology that brought thousands light is threatening to send thousands into a new dark era.
        </p>
        <p>
          I am the descendant of sharecroppers, whose ancestors were brought here through the transatlantic slave trade. In my culture, both past and present, we are and were forever deeply connected to the foreign land in which we found ourselves. From the islands to the city, we remained connected to Ase, the force that, to me, is the beloved life force of us all. We call the practice of honoring our ancestors, our land, our past, and the spoken word Sankofa: Akan for "go back and get it," meaning reach into the past to build the future. It's not about the earth, because you cannot build for the future without respect for those who came before.
        </p>
        <p>
          In the present, I am a graduate student at UC Berkeley, studying Power and Autonomous Systems in the Master of Advanced Study in Engineering program. A descendant of sharecroppers and steel mill workers, the past guided me to higher education because, as Dr. Seuss stated in The Lorax, unless someone like you cares a lot, it won't get better. I am an untraditional candidate for a PhD program. I lack research experience, but what I lack in formal training I bring in grit, curiosity, and the ability to, as they say in my culture, "see through their eyes."
        </p>
        <p>
          When I returned to my home state after making the decision to pause my corporate software engineering career, I saw the disparities between the common folk and the tech elite. I saw it first in my own family. My brother can't read past a sixth-grade level. I went to private school all the way through. We had the same family and the same home, but we got different resources. People call that survival of the fittest. I don't think I was the fittest. I was the child who was given the resources, with the expectation that I'd bring money back home. And I did, for years. Somebody had to choose, because there wasn't enough for both of us.
        </p>
        <p>
          I see that same choice across Prince George's County, Maryland, where I'm from. Only{" "}
          <a href="https://www.thebanner.com/education/k-12-schools/prince-georges-county-mcap-results-2026-FMY3Y42TBVGYPOTEJZQLSDMUOA/">13.7% of our public school students are proficient in math</a>
          {", about half the state rate. Some neighborhoods don't have a real grocery store nearby. Then came the data centers. In 2024, the county's planning board quietly signed off on an "}
          <a href="https://www.washingtonpost.com/dc-md-va/2026/01/01/data-centers-prince-georges-county/">820-megawatt campus</a>
          {" at the old Landover Mall. Residents fought back and won a "}
          <a href="https://wtop.com/prince-georges-county/2026/07/prince-georges-co-extends-pause-on-hyperscale-data-center-development/">two-year pause on new projects</a>
          {", but we're already paying for the demand. Power auctions added an estimated "}
          <a href="https://content.govdelivery.com/accounts/MDOPC/bulletins/3ead2f8">$17.68 a month</a>
          {" to a typical Pepco bill in Maryland over two years, and data centers drove most of the new demand in the latest one. Maryland is projected to cover "}
          <a href="https://opc.maryland.gov/Consumer-Learning/FERC-and-PJM-Issues">8 to 10% of key regional grid projects</a>
          {" while causing just 2% of the growth."}
        </p>
        <KawaiiStats />
        <p>
          I code switch between AAVE, Spanish, and standard English, sometimes in the same day. People treat that like something to fix. It's my edge. I move between all of those worlds, and I'm fluent in each one. That's what led me to build Sprout, which takes live grid data and turns it into a clear read on how stressed the power grid is in a region, so it isn't only experts who can see what's happening. I <a href="#news">presented it at Autodesk during SF Tech Week</a>.
        </p>
        <p className="sp-about-pull">
          My family had to decide who got the resources. Now the grid is making that decision for whole communities. I was the one who got them, so I'm using them to make sure people back home can see what they're paying for and have a say in it.
        </p>
        <p>
          Presently, I am a graduate student at UC Berkeley, studying Power and Autonomous Systems in the Master of Advanced Study in Engineering program. A descendant of sharecroppers and steel mill workers, I was guided to higher education by the past because, as Dr. Seuss stated in The Lorax, "unless someone like you cares a lot, it won't get better."
        </p>
        <p>
          I was the runt. I was the poor one, the one driving hours to private school, the one who was homeless and couch surfing at times. I fought for every room I'm in. My brother can't read past a sixth-grade level. We came from the same family, but we got different resources. People call that survival of the fittest. I don't think I was the fittest. I was the child who was given the resources, with the expectation that I'd bring money back home.
        </p>
        <p>
          And I did bring money back home. From ages 10 to 15, I walked dogs, pet-sat my neighbor's bird, and helped my aunt clean and turn over her Airbnb. From 15 to 17, I served tables at a pho restaurant, worked at a beauty supply store, and got paid to babysit and do makeup. At 17, I cold-called tech companies until one said yes, and that became my first tech job, at Xometry. In 2020, sitting broke in my dorm room, I turned $150 into a small online business. Nobody handed me the door. I knocked until it opened.
        </p>
        <p>
          In Darwin's world, the runt gets pushed away from the food. It can accept the rejection, or it can fight its way back in. I fought. But I was never fighting for dominance. My mom used to say I have a tiger on my back. I always took that to mean I couldn't stop, because there was nothing for me where I was standing. I had to keep working toward something greater, not only for myself, but for.... The runt who makes it back to the table knows exactly who is still missing from it. I want to build a greater future for them.
        </p>
        <p>
          I see science as the great equalizer. The grid doesn't care who your parents are, and a good result holds no matter who found it. Isn't that what meritocracy is all about? But it only works if people like me are in the room.
        </p>
        <p>
          Years later, a macroeconomics class gave me the words for how I grew up: infinite wants, limited resources. In my house, that meant hearing "we have food at home" when I wanted a Happy Meal. On the grid, it means deciding who gets the power and who gets the bill.
        </p>
        <p>
          After making the decision to pause my corporate software engineering career, I returned home, where I witnessed firsthand the disparities between the common folk and the tech elite. In Prince George's County, Maryland, only 13.7% of public school students are proficient in math, about half the state rate. In 2024, our planning board quietly signed off on an 820-megawatt data center campus at the old Landover Mall. Residents fought back, but we're already paying for the demand. Maryland is projected to cover 8 to 10% of key regional grid projects while causing just 2% of the growth.
        </p>
        <figure className="sp-about-farm">
          <img
            src="/images/sprout-app/marissa-goat.webp"
            alt="Marissa holding a young goat in a barn"
            width="720"
            height="960"
            loading="lazy"
          />
          <figcaption>My Maryland farm roots</figcaption>
        </figure>
        <p>
          I have gone crabbing on a watershed and worked as a farmhand. A watershed teaches you that nothing stays where it starts. What happens upstream ends up in somebody else's water, and the people downstream usually had no say in it. The power grid works the same way. Most of the data centers are upstream in Northern Virginia. My family is downstream in Prince George's County, opening the bill.
        </p>
        <p>
          {'So when I read "'}
          <a href="https://www.belfercenter.org/sites/default/files/2026-02/Mural%20et%20al_AI%20Data%20Centers%20Grid_20260206.pdf">AI, Data Centers, and the U.S. Electric Grid: A Watershed Moment</a>
          {'," by Professor Le Xie and his colleagues, the title hit me literally. The brief ends by asking how grid costs should be shared and how communities can be shielded from higher bills. I have lived downstream of those questions. I want to bring in Maryland, a state paying for a boom that is mostly happening across the river.'}
        </p>
        <p>
          I already started. I built Sprout, which turns live grid price and demand data into a clear read on regional grid stress, and I presented it at Autodesk during SF Tech Week. The lab asks who should pay. Sprout asks whether the people paying can see what's happening, and what they would do if they could. That is why I need to be in this lab. I want to put those two questions together by measuring who is upstream, who is downstream, and what a fair split would look like.
        </p>
        <p>
          I am an untraditional candidate for a PhD program. What I lack in formal training I bring in grit, curiosity, and the ability to, as they say in my culture, "see through their eyes." I code switch between AAVE, Spanish, and standard English, and I move between all of those worlds. That's my edge.
        </p>
        <p className="sp-about-pull">
          I know what it is to live downstream. I want to help decide what flows there.
        </p>
        <h2>Sprout's plan (GTM)</h2>
        <p>
          <a href="#sprouts-in-homes">My plan for Sprout</a> starts small. First, I'll connect real utility rate plans, so a household sees what the peak costs them, not just that the grid is stressed. Next, I'll run a small household pilot and measure how much electricity people actually move off peak. Then I'll take those results to a utility demand-response program and bring Sprout home to Maryland. Every step is also a research result.
        </p>
        <section className="sp-about-policy" aria-labelledby="sp-policy-title">
          <h2 id="sp-policy-title">Who pays?</h2>
          <p>To the Maryland Public Service Commission,</p>
          <p>
            You are facing a decision that will shape Maryland's electricity bills for a generation. Data centers are driving most of the new demand on the regional grid, and Maryland ratepayers are already paying for it. The pause does not answer the question before you. Who pays?
          </p>
          <p>
            The problem is not only that costs are rising. It is that the people paying cannot see what they are paying for. Cost allocation proceedings are technical, slow, and legible mainly to experts, which means the communities most affected are the least equipped to participate.
          </p>
          <p>
            Research at the intersection of technology and policy is useful here because it can make the invisible visible and test what follows. At MIT, I want to study how grid price and demand data can be turned into a clear read on regional stress. I want to measure who is upstream, who is downstream, and what a fair split would look like, and then test whether giving households a clear view of peak costs changes how much electricity they actually move off peak.
          </p>
          <p>
            That is a policy question with an empirical answer. If legibility changes behavior, demand-response programs can be designed around it. If it doesn't, you will know before you build a rate structure on the assumption that it does.
          </p>
          <p>
            Every step of Sprout's household pilot produces something your Commission can use in a cost-allocation proceeding.
          </p>
          <p>
            I want to do this work at MIT IDSS and TPP because I want to be where engineering, data, and policy sit in the same room. I know what it is to live downstream. I want to help decide what flows there, and to give Maryland ratepayers the tools to be in that decision, not just its bill.
          </p>
        </section>
        <h2>Where I see myself after</h2>
        <p>
          After the PhD, I see myself leading research on who benefits from AI and energy infrastructure, and carrying that work into the rooms where electric rates get decided. I also want to bring more BIPOC women into STEM, so we help decide who the cloud serves.
        </p>
        <h2>New ending</h2>
        <p className="sp-about-end">
          <a href="https://www.poetryfoundation.org/poems/45557/the-tables-turned">William Wordsworth</a> wrote, "Come forth into the light of things, / Let Nature be your teacher." The watershed was my first teacher. I know what it is to live downstream. I want to help decide what flows there.
        </p>
      </div>
    </article>
  );
}
