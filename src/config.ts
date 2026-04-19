import fs from "fs";
import os from "os";
import path from "path";

type Config = {
    dbUrl: string;
    currentUserName: string;
};

function getConfigFilePath() {
    const homeDir = os.homedir();
    const configPath = path.join(homeDir, "/.gatorconfig.json");
    return configPath;
}

function writeConfig(cfg: Config) {
    const fullPath = getConfigFilePath();

    const rawConfig = {
        db_url: cfg.dbUrl,
        current_user_name: cfg.currentUserName,
    };

    const data = JSON.stringify(rawConfig, null, 2);

    fs.writeFileSync(fullPath, data, { encoding: "utf-8"});
}

function validateConfig(rawConfig: any) {
    if (!rawConfig.db_url || typeof rawConfig.db_url !== "string") {
        throw new Error("db_url is required in the config file");
    }
    if (!rawConfig.current_user_name ||
        typeof rawConfig.current_user_name !== "string"
    ) {
        throw new Error("current_user_name is required in config file");
    }

    const config: Config = {
        dbUrl: rawConfig.db_url,
        currentUserName: rawConfig.current_user_name,
    };

    return config;
}

export function setUser(userName: string) {
    const config = readConfig();
    config.currentUserName = userName;
    writeConfig(config);
}

export function readConfig() {
    const fullPath = getConfigFilePath();

    const data = fs.readFileSync(fullPath, "utf-8");
    const rawConfig = JSON.parse(data);

    return validateConfig(rawConfig);
}