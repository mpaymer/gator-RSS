import { fetchFeed } from "src/lib/rss";

export async function handlerAgg(_: string) {
  const feedURL = "https://www.wagslane.dev/index.xml";

  const rssFeedData = await fetchFeed(feedURL);

  if (!rssFeedData) {
    throw new Error("RSS Feed was undefined");
  }

  const rssFeedDataString = JSON.stringify(rssFeedData, null, 2);
  console.log(rssFeedDataString);
}
