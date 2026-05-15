import { readConfig } from "src/config";
import { createFeedFollow } from "src/lib/db/queries/feed_follows";
import { createFeed, getFeeds } from "src/lib/db/queries/feeds";
import { getUser, getUserById } from "src/lib/db/queries/users";
import { type User, Feed } from "src/lib/db/schema";

export async function handlerAddFeed(cmdName: string, ...args: string[]) {
  if (args.length !== 2) {
    throw new Error(`usage: ${cmdName} <feed name> <feed url>`);
  }

  const feedName = args[0];
  const feedUrl = args[1];
  const activeUserName = readConfig().currentUserName;

  // get current user from db
  const user = await getUser(activeUserName);
  if (!user) {
    throw new Error(`User not found. Cannot create feed without user.`);
  }

  // create feed and connect current user
  const createdFeed = await createFeed(feedName, feedUrl, user.id);

  // create a feed follow record for that user and feed
  await createFeedFollow(user.id, createdFeed.id);

  // print info to console
  printFeed(user, createdFeed);
}

export async function handlerListFeeds(_: string) {
  const feeds = await getFeeds();
  if (feeds.length === 0) {
    console.log("No feeds created yet.");
  } else {
    console.log("Feeds:");
    const feedTable: {
      "Feed Name": string;
      "Feed URL": string;
      "Created By": string;
    }[] = [];
    for (const feed of feeds) {
      const feedCreator = await getUserById(feed.userId);
      const feedTableRow = {
        "Feed Name": feed.name,
        "Feed URL": feed.url,
        "Created By": feedCreator.name,
      };
      feedTable.push(feedTableRow);
    }
    console.table(feedTable);
  }
}

function printFeed(user: User, feed: Feed) {
  console.log(`on ${feed.createdAt}`);
  console.log(`user (${user.name}) has subscribed to:`);
  console.log(`Feed Name: ${feed.name}`);
  console.log(`Feed URL: ${feed.url}`);
}
