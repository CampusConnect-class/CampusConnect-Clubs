import path from "node:path";
import dotenv from "dotenv";

// Load .env.local first so local development overrides match prior @next/env behavior,
// then fall back to .env for shared/default configuration.
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });
