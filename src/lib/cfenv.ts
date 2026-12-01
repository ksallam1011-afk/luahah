import { env as cfEnv } from "cloudflare:workers";
import type { Env } from "./db.js";

// في Astro v6+ يجب استخدام `cloudflare:workers` بدل Astro.locals.runtime.env
export const env = cfEnv as Env;
