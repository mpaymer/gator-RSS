import { createUser, getUser } from "src/lib/db/queries/users";
import { setUser } from "../config";

export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length !== 1) {
        throw new Error(`usage: ${cmdName} <name>`);
    }

    const userName = args[0];
    const user = await getUser(userName);
    let doesUserExist = false;
    if (user && user.name === userName) {
        doesUserExist = true;
    }
    if (doesUserExist) {
        setUser(userName);
        console.log(`User ${userName} has been set.`);
        console.log(`${userName} is now the active user.`);
    } else {
        throw new Error(`Cannot log in as ${userName}. User does not exist.`);
    }
    
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
    if (args.length !==1) {
        throw new Error(`usage: ${cmdName} <name>`);
    }

    const userName = args[0];
    const user = await getUser(userName);
    let doesUserExist = false;
    if (user && user.name === userName) {
        doesUserExist = true;
    }
    if (!doesUserExist) {
        const createdUser = await createUser(userName);
        setUser(userName);

        console.log(`User ${createdUser.name} has been created.`);
        console.log(`Id: ${createdUser.id}`);
        console.log(`Name: ${createdUser.name}`);
        console.log(`CreatedAt: ${createdUser.createdAt}`);
        console.log(`UpdatedAt: ${createdUser.updatedAt}`);
        console.log();
        console.log(`${userName} is now the active user.`);
    } else {
        throw new Error(`User ${userName} has already been created.`);
    }
}