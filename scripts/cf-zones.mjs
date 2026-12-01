import { readFileSync } from "node:fs";
import { join } from "node:path";

const configPath = join(process.env.APPDATA, "xdg.config", ".wrangler", "config", "default.toml");
const text = readFileSync(configPath, "utf8");
const token = text.match(/oauth_token = "([^"]+)"/)[1];
const account = "e7f7f7ea93113145e2c7590df264114b";

const res = await fetch(
  `https://api.cloudflare.com/client/v4/zones?account.id=${account}&per_page=100`,
  { headers: { Authorization: `Bearer ${token}` } },
);
const data = await res.json();
console.log("status", res.status, "success", data.success);
console.log("zones:", (data.result || []).map((z) => `${z.name} (${z.id})`).join("\n"));
if (data.errors?.length) console.log(data.errors);
