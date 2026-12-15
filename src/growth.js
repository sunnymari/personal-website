const atomNamespace = "http://www.w3.org/2005/Atom";
const youtubeNamespace = "http://www.youtube.com/xml/schemas/2015";
const list = document.querySelector("[data-youtube-list]");
const status = document.querySelector("[data-youtube-status]");

function videoCard(id, title) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = `https://www.youtube.com/watch?v=${id}`;

  const image = document.createElement("img");
  image.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  image.alt = "";
  image.width = 320;
  image.height = 180;
  image.loading = "lazy";
  image.decoding = "async";

  const label = document.createElement("span");
  label.textContent = title;
  link.append(image, label);
  item.append(link);
  return item;
}

async function loadYouTube() {
  status.hidden = false;
  status.textContent = "Loading recent videos…";

  try {
    const response = await fetch("/api/growth-youtube", { signal: AbortSignal.timeout(6500) });
    if (!response.ok) throw new Error("YouTube feed unavailable");

    const feed = new DOMParser().parseFromString(await response.text(), "application/xml");
    const entries = feed.getElementsByTagNameNS(atomNamespace, "entry");
    const cards = [...entries].slice(0, 3).flatMap((entry) => {
      const id = entry.getElementsByTagNameNS(youtubeNamespace, "videoId")[0]?.textContent;
      const title = entry.getElementsByTagNameNS(atomNamespace, "title")[0]?.textContent?.trim();
      return title && /^[\w-]{11}$/.test(id ?? "") ? [videoCard(id, title)] : [];
    });

    if (!cards.length) throw new Error("YouTube feed has no videos");
    list.replaceChildren(...cards);
    list.hidden = false;
    status.hidden = true;
  } catch {
    status.textContent = "Recent videos are available on the YouTube channel.";
  }
}

loadYouTube();
