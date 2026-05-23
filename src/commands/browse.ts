import { User } from "src/lib/db/schema";
import { getPostsForUser } from "./posts";

export async function handlerBrowse(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length > 1) {
    throw new Error(`usage: ${cmdName} [limit]`);
  }

  const limitArg = args[0];

  const parsed = limitArg ? Number.parseInt(limitArg) : 2;
  const postLimit = Number.isNaN(parsed) ? 2 : parsed;

  const posts = await getPostsForUser(user, postLimit);

  for (let i = 0; i < posts.length; i++) {
    console.log(`${i + 1}.`);
    console.log(`  Title: ${posts[i].title}`);
    console.log(`  Url: ${posts[i].url}`);
    console.log(`  Published on: ${posts[i].publishedAt}`);
    console.log(`  Description: ${posts[i].description}`);
  }
}
