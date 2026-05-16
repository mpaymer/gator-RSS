import {
  createFeedFollow,
  getFeedFollowsForUser,
} from "src/lib/db/queries/feed_follows";
import { getFeedByURL } from "src/lib/db/queries/feeds";
import { User } from "src/lib/db/schema";

export async function handlerFollowFeed(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <feed url>`);
  }

  const feedUrl = args[0];

  // get feed by url
  const feedId = (await getFeedByURL(feedUrl)).id;

  // create new feed follow record
  const feedFollow = await createFeedFollow(user.id, feedId);

  // print name of feed and current user
  console.log(
    `${feedFollow.userName} is now following feed ${feedFollow.feedName}`,
  );
}

export async function handlerFollowing(_: string, user: User) {
  // get feeds that user is following
  const feedFollows = await getFeedFollowsForUser(user.id);

  // print to console
  if (feedFollows.length > 0) {
    console.log(`${user.name} is following:`);
    for (const feed of feedFollows) {
      console.log(`- ${feed.feedName}`);
    }
  } else {
    console.log(`${user.name} is not following any feeds.`);
    console.log(
      "Run command [addfeed] <Feed Name> <Feed URL> to add new feed.",
    );
  }
}
