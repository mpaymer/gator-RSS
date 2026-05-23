import { eq } from "drizzle-orm";
import { db } from "..";
import { posts } from "../schema";

export async function createPost(
  title: string,
  url: string,
  description: string,
  publishedAt: Date,
  feedId: string,
) {
  try {
    const result = await db
      .insert(posts)
      .values({
        title: title,
        url: url,
        description: description,
        publishedAt: publishedAt,
        feedId: feedId,
      })
      .onConflictDoNothing({ target: posts.url })
      .returning({ id: posts.id });

    return result.length > 0;
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Failed to save post: ${title}: ${err.message}`);
    }
    return false;
  }
}

export async function getPostsByFeedId(feedId: string) {
  const result = await db.select().from(posts).where(eq(posts.feedId, feedId));

  return result;
}
