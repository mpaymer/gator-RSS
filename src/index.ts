import { exit } from "node:process";
import { handlerLogin } from "./commands/users";
import { type CommandsRegistry, registerCommand, runCommand } from "./commands/commands";

function main() {
    const rootArgs: string[] = process.argv.slice(2);
    
    if (rootArgs.length < 1) {
        console.log("usage: cli <command> [args...]");
        exit(1);
    }
    
    const [cmdName, ...cmdArgs] = rootArgs;
    const cmdRegistry: CommandsRegistry = {};

    registerCommand(cmdRegistry, "login", handlerLogin)

    try {
        runCommand(cmdRegistry, cmdName, ...cmdArgs);
    } catch (err) {
        if (err instanceof Error) {
            console.error(`Error running command ${cmdName}: ${err.message}`);
        } else {
            console.error(`Error running command ${cmdName}: ${err}`);
        }
        exit(1);
    }
}

main();