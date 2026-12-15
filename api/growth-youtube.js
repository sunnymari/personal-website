const channelFeed = "https://www.youtube.com/feeds/videos.xml?channel_id=UCUomIkNZEUcwLjJJaXhGU5g";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;
    res.end();
    return;
  }

  try {
    const feed = await fetch(channelFeed, {
      headers: { Accept: "application/atom+xml" },
      signal: AbortSignal.timeout(5000),
    });
    if (!feed.ok || !feed.headers.get("content-type")?.includes("xml")) {
      throw new Error("YouTube feed unavailable");
    }

    const xml = await feed.text();
    res.setHeader("Content-Type", "application/atom+xml; charset=utf-8");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=900, stale-while-revalidate=3600");
    res.end(xml);
  } catch {
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 502;
    res.end();
  }
}
