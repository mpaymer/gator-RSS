import { CommandHandler, UserCommandHandler } from "src/commands/commands";
import { getUser } from "./db/queries/users";
import { readConfig } from "src/config";

export function middlewareLoggedIn(
  handler: UserCommandHandler,
): CommandHandler {
  return async (cmdName: string, ...args: string[]) => {
    const activeUserName = readConfig().currentUserName;

    if (!activeUserName) {
      throw new Error("Invalid config file. No current username found.");
    }

    const user = await getUser(activeUserName);
    if (!user) {
      throw new Error(`User ${activeUserName} not found`);
    }

    await handler(cmdName, user, ...args);
  };
}
