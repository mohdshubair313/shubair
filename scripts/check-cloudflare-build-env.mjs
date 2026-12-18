import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

const publicBuildKeys = new Set(["NEXT_PUBLIC_SITE_URL"]);
const modes = ["development", "production", "test"];
const files = [".env", ".env.local", ...modes.flatMap(mode => [`.env.${mode}`, `.env.${mode}.local`])];

// OpenNext serializes dotenv values into its Worker artifact. Runtime settings belong in Wrangler.
for (const directory of [process.cwd(), resolve(process.cwd(), "..")]) {
  for (const filename of files) {
    const path = resolve(directory, filename);
    if (!existsSync(path)) continue;
    const privateKeys = Object.keys(parseEnv(readFileSync(path, "utf8")))
      .filter(key => !publicBuildKeys.has(key));
    if (privateKeys.length) {
      console.error(`Cloudflare build stopped. Use a clean build directory and Wrangler runtime settings for ${privateKeys.join(", ")}.`);
      process.exit(1);
    }
  }
}
