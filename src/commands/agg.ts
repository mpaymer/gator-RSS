import { getNextFeedToFetch, markFeedFetched } from "src/lib/db/queries/feeds";
import { createPost } from "src/lib/db/queries/posts";
import { fetchFeed } from "src/lib/rss";

export async function handlerAgg(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <duration (1m, 1h, etc.)>`);
  }

  const time_between_reqs = args[0];
  const time_between_reqs_ms = parseDuration(time_between_reqs);

  console.log(`Collecting feeds every ${formatDuration(time_between_reqs_ms)}`);
  console.log();

  await scrapeFeeds().catch(handleError);

  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, time_between_reqs_ms);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}

export async function scrapeFeeds() {
  const nextFeed = await getNextFeedToFetch();

  if (!nextFeed) {
    console.log("No feeds to fetch.");
    return;
  }

  // fetch the feed using the url
  const rssFeedData = await fetchFeed(nextFeed.url);

  if (!rssFeedData) {
    throw new Error("RSS Feed was undefined");
  }

  // mark the feed as fetched
  await markFeedFetched(nextFeed.id);

  for (const item of rssFeedData.channel.item) {
    // Make sure published date can be stored in proper format
    const pubDate = parseDate(item.pubDate);

    if (!pubDate) {
      // log and skip
      console.warn(
        `Skipping post "${item.title}": Invalid date format "${item.pubDate}`,
      );
      continue;
    }

    // save post to database
    await createPost(
      item.title,
      item.link,
      item.description,
      pubDate,
      nextFeed.id,
    );
  }
}

function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);

  if (!match) {
    throw new Error(`Invalid duration string: ${durationStr}`);
  }

  const value = Number(match[1]);
  const unit = match[2];

  switch (unit) {
    case "ms":
      return value;
    case "s":
      return value * 1000;
    case "m":
      return value * 60_000;
    case "h":
      return value * 3_600_000;
    default:
      throw new Error(`Unknown unit: ${unit}`);
  }
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours}h${minutes}m${seconds}s`;
}

function handleError(err: unknown) {
  console.error("Error while scraping feeds:", err);
}

function parseDate(dateString: string) {
  if (!dateString) {
    return null;
  }

  const date = new Date(dateString);

  return isNaN(date.getTime()) ? null : date;
}
