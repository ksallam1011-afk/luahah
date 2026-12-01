import { randomToken } from "./crypto.js";
import type { Env, Listing } from "./db.js";

const types: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_BYTES = 6 * 1024 * 1024;

export async function saveUpload(
  env: Env,
  file: FormDataEntryValue | null,
  _kind: "plates" | "private",
): Promise<string> {
  if (!file || typeof file === "string" || file.size === 0) return "";
  const ext = types[file.type];
  if (!ext) throw new Error("نوع الصورة غير مدعوم — استخدم JPG أو PNG أو WebP");
  if (file.size > MAX_BYTES) throw new Error("حجم الصورة أكبر من 6 ميجابايت");

  const name = `${randomToken(16)}.${ext}`;
  const data = new Uint8Array(await file.arrayBuffer());
  await env.DB.prepare("INSERT INTO uploads (name, mime, data) VALUES (?, ?, ?)")
    .bind(name, file.type, data)
    .run();
  return name;
}

export function isSafeFileName(name: string): boolean {
  return /^[a-f0-9]{32}\.(jpg|png|webp|gif)$/.test(name);
}

export async function getUpload(
  env: Env,
  name: string,
): Promise<{ mime: string; data: Uint8Array } | null> {
  if (!isSafeFileName(name)) return null;
  const rows = (
    await env.DB.prepare("SELECT mime, data FROM uploads WHERE name = ?").bind(name).all()
  ).results as Array<{ mime: string; data: ArrayBuffer | Uint8Array }>;
  const row = rows[0];
  if (!row) return null;
  const bytes = row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data);
  return { mime: row.mime, data: bytes };
}

export async function deleteUpload(env: Env, name: string): Promise<void> {
  if (!isSafeFileName(name)) return;
  await env.DB.prepare("DELETE FROM uploads WHERE name = ?").bind(name).run();
}

export async function deleteListingFiles(env: Env, listing: Listing): Promise<void> {
  await Promise.all([
    deleteUpload(env, listing.plate_image),
    deleteUpload(env, listing.ownership_form),
    deleteUpload(env, listing.operator_proof),
  ]);
}

export function plateImageUrl(name: string): string {
  return name ? `/media/${name}` : "";
}

export function privateImageUrl(name: string): string {
  return name ? `/admin-media/${name}` : "";
}
