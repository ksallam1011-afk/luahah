import type { D1Database } from "@cloudflare/workers-types";

export interface Env {
  DB: D1Database;
}

export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "expired";

export interface Listing {
  id: number;
  slug: string;
  plate_number: string;
  plate_type: string;
  category: string;
  section: string;
  shape: string;
  current_bid: number;
  final_price: number;
  location: string;
  plate_image: string;
  phone: string;
  ownership_form: string;
  operator: string;
  number_location: string;
  operator_proof: string;
  notes: string;
  status: ListingStatus;
  owner_token: string;
  featured: number;
  views: number;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
}

export interface Section {
  slug: string;
  name: string;
  description: string;
  icon: string;
  display_mode: string;
  parent: string;
  order_index: number;
  active: number;
}

function first<T>(results: T[] | undefined): T | undefined {
  return results?.[0];
}

export async function getSetting(env: Env, key: string, fallback = ""): Promise<string> {
  const row = first(
    (await env.DB.prepare("SELECT value FROM settings WHERE key = ?").bind(key).all()).results,
  ) as { value: string } | undefined;
  return row?.value ?? fallback;
}

export async function getAllSettings(env: Env): Promise<Record<string, string>> {
  const rows = (await env.DB.prepare("SELECT key, value FROM settings").all()).results as Array<{
    key: string;
    value: string;
  }>;
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export async function setSetting(env: Env, key: string, value: string): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
  )
    .bind(key, value)
    .run();
}

export async function getSections(env: Env, onlyActive = true): Promise<Section[]> {
  const query = `SELECT * FROM sections ${onlyActive ? "WHERE active = 1" : ""}
    ORDER BY CASE WHEN parent = '' THEN 0 ELSE 1 END, order_index, slug`;
  return (await env.DB.prepare(query).all()).results as unknown as Section[];
}

export async function getSection(env: Env, slug: string): Promise<Section | undefined> {
  return first(
    (await env.DB.prepare("SELECT * FROM sections WHERE slug = ?").bind(slug).all()).results,
  ) as Section | undefined;
}
