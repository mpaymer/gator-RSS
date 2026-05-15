import { readConfig } from "src/config";
import {
  createFeedFollow,
  getFeedFollowsForUser,
} from "src/lib/db/queries/feed_follows";
import { getFeedByURL } from "src/lib/db/queries/feeds";
import { getUser } from "src/lib/db/queries/users";

export async function handlerFollowFeed(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <feed url>`);
  }

  const feedUrl = args[0];

  // get current user
  const activeUserName = readConfig().currentUserName;
  const userId = (await getUser(activeUserName)).id;

  // get feed by url
  const feedId = (await getFeedByURL(feedUrl)).id;

  // create new feed follow record
  const feedFollow = await createFeedFollow(userId, feedId);

  // print name of feed and current user
  console.log(
    `${feedFollow.userName} is now following feed ${feedFollow.feedName}`,
  );
}

export async function handlerFollowing(_: string) {
  // get current user id
  const activeUserName = readConfig().currentUserName;
  const userId = (await getUser(activeUserName)).id;

  // get feeds that user is following
  const feedFollows = await getFeedFollowsForUser(userId);

  // print to console
  if (feedFollows.length > 0) {
    console.log(`${activeUserName} is following:`);
    for (const feed of feedFollows) {
      console.log(`- ${feed.feedName}`);
    }
  } else {
    console.log(`${activeUserName} is not following any feeds.`);
    console.log(
      "Run command [addfeed] <Feed Name> <Feed URL> to add new feed.",
    );
  }
}
