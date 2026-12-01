/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

import type { Env } from "./lib/db.js";

declare global {
  namespace App {
    interface Locals {
      runtime: {
        env: Env;
      };
    }
  }
}

export {};
