import { setUser, readConfig } from "./config";

function main() {
    setUser("Matthew");
    const config = readConfig();
    console.log(config);
}

main();