import { eq, sql } from "drizzle-orm";
import { db } from "..";
import { Feed, feeds } from "../schema";

export async function createFeed(name: string, url: string, userId: string) {
  const [result] = await db
    .insert(feeds)
    .values({
      name: name,
      url: url,
      userId: userId,
    })
    .returning();
  return result;
}

export async function getFeeds() {
  const result = await db.select().from(feeds);
  return result;
}

export async function getFeedByURL(url: string) {
  const [result] = await db.select().from(feeds).where(eq(feeds.url, url));
  return result;
}

export async function markFeedFetched(id: string) {
  const currentTime = new Date();
  await db
    .update(feeds)
    .set({
      updatedAt: currentTime,
      lastFetchedAt: currentTime,
    })
    .where(eq(feeds.id, id));
}

export async function getNextFeedToFetch() {
  const rows = await db.execute<Feed>(
    sql`select * from ${feeds} order by ${feeds.lastFetchedAt} ASC NULLS FIRST;`,
  );

  const [row] = rows as Feed[];

  return row ?? null;
}
