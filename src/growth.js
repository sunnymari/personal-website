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

const posts = document.querySelector("#model-posts");
const layouts = document.querySelectorAll("[data-layout]");
const sideButtons = document.querySelectorAll("[data-side]");
const cardSides = document.querySelectorAll(".growth-comp a");

layouts.forEach(button => button.addEventListener("click", () => {
  posts.classList.toggle("is-feed", button.dataset.layout === "posts");
  layouts.forEach(tab => tab.setAttribute("aria-pressed", String(tab === button)));
  posts.scrollTop = 0;
}));

sideButtons.forEach((button, index) => button.addEventListener("click", () => {
  sideButtons.forEach(tab => tab.setAttribute("aria-pressed", String(tab === button)));
  cardSides.forEach((side, i) => { side.hidden = i !== index; });
}));

const viewer = document.querySelector(".growth-viewer");
let photos = [];
const preview = viewer.querySelector("img");
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  preview.src = photo.href;
  preview.alt = photo.querySelector("img").alt;
  viewer.querySelector("a").href = photo.href;
  viewer.querySelector("strong").textContent = photo.dataset.photo;
  if (!viewer.open) viewer.showModal();
}

document.querySelectorAll("[data-photo]").forEach(photo => {
  photo.addEventListener("click", event => {
    if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // Keep Stories separate and show the shared comp card cover only once.
    const links = [...photo.closest("section").querySelectorAll("[data-photo]")];
    photos = [...new Map(links.map(link => [link.href, link])).values()];
    showPhoto(photos.findIndex(entry => entry.href === photo.href));
  });
});
viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
viewer.querySelector("[data-prev]").addEventListener("click", () => showPhoto(currentPhoto - 1));
viewer.querySelector("[data-next]").addEventListener("click", () => showPhoto(currentPhoto + 1));
viewer.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") showPhoto(currentPhoto - 1);
  if (event.key === "ArrowRight") showPhoto(currentPhoto + 1);
});
viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});

let startTouch;
preview.addEventListener("touchstart", event => {
  startTouch = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
preview.addEventListener("touchend", event => {
  if (!startTouch || event.touches.length) return;
  const dx = event.changedTouches[0].clientX - startTouch.clientX;
  const dy = event.changedTouches[0].clientY - startTouch.clientY;
  startTouch = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
    event.preventDefault();
    showPhoto(currentPhoto + (dx < 0 ? 1 : -1));
  }
}, { passive: false });
