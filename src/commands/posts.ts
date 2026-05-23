import { getFeedFollowsForUser } from "src/lib/db/queries/feed_follows";
import { getPostsByFeedId } from "src/lib/db/queries/posts";
import { getUserById } from "src/lib/db/queries/users";
import { Post, User } from "src/lib/db/schema";

export async function getPostsForUser(
  user: User,
  numberOfPostsReturned: number,
) {
  const posts: Post[] = [];
  // get feeds for the user

  // get the user table record
  const userRecord = await getUserById(user.id);

  // get the feed follows associated with that user
  const feedFollows = await getFeedFollowsForUser(userRecord.id);

  for (const feed of feedFollows) {
    const postsFromFeed = await getPostsByFeedId(feed.feedId);
    posts.push(...postsFromFeed);
  }

  // sort posts by published date
  return posts
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, numberOfPostsReturned);
}
