import { exit } from "node:process";
import { handlerLogin, handlerRegister, handlerUsers } from "./commands/users";
import {
  type CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commands/commands";
import { handlerReset } from "./commands/reset";
import { handlerAgg } from "./commands/agg";
import { handlerAddFeed, handlerListFeeds } from "./commands/feeds";
import {
  handlerFollowFeed,
  handlerFollowing,
  handlerUnfollowFeed,
} from "./commands/feed_follows";
import { middlewareLoggedIn } from "./lib/loginMiddleware";
import { handlerBrowse } from "./commands/browse";

async function main() {
  const rootArgs: string[] = process.argv.slice(2);

  if (rootArgs.length < 1) {
    console.log("usage: cli <command> [args...]");
    exit(1);
  }

  const [cmdName, ...cmdArgs] = rootArgs;
  const cmdRegistry: CommandsRegistry = {};

  registerCommand(cmdRegistry, "login", handlerLogin);
  registerCommand(cmdRegistry, "register", handlerRegister);
  registerCommand(cmdRegistry, "reset", handlerReset);
  registerCommand(cmdRegistry, "users", handlerUsers);
  registerCommand(cmdRegistry, "agg", handlerAgg);
  registerCommand(cmdRegistry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(cmdRegistry, "feeds", handlerListFeeds);
  registerCommand(cmdRegistry, "follow", middlewareLoggedIn(handlerFollowFeed));
  registerCommand(
    cmdRegistry,
    "following",
    middlewareLoggedIn(handlerFollowing),
  );
  registerCommand(
    cmdRegistry,
    "unfollow",
    middlewareLoggedIn(handlerUnfollowFeed),
  );
  registerCommand(cmdRegistry, "browse", middlewareLoggedIn(handlerBrowse));

  try {
    await runCommand(cmdRegistry, cmdName, ...cmdArgs);
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Error running command ${cmdName}: ${err.message}`);
    } else {
      console.error(`Error running command ${cmdName}: ${err}`);
    }
    exit(1);
  }

  exit(0);
}

main();
