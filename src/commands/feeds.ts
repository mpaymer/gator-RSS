import { readConfig } from "src/config";
import { createFeed } from "src/lib/db/queries/feeds";
import { getUser } from "src/lib/db/queries/users";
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

  // print info to console
  printFeed(user, createdFeed);
}

function printFeed(user: User, feed: Feed) {
  console.log(`on ${feed.createdAt}`);
  console.log(`user (${user.name}) has subscribed to:`);
  console.log(`Feed Name: ${feed.name}`);
  console.log(`Feed URL: ${feed.url}`);
}
