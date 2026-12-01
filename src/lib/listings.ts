import type { Env, Listing, ListingStatus } from "./db.js";
import { deleteListingFiles } from "./media.js";
import { randomToken } from "./crypto.js";

export interface ListingFilters {
  status?: ListingStatus;
  section?: string;
  shape?: string;
  location?: string;
  plateType?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc" | "bid-desc";
  featured?: boolean;
  limit?: number;
}

const orders: Record<string, string> = {
  newest: "featured DESC, created_at DESC, id DESC",
  "price-asc": "final_price ASC, id DESC",
  "price-desc": "final_price DESC, id DESC",
  "bid-desc": "current_bid DESC, id DESC",
};

export async function queryListings(env: Env, filters: ListingFilters = {}): Promise<Listing[]> {
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (filters.status) {
    clauses.push("status = ?");
    params.push(filters.status);
  }
  if (filters.section) {
    clauses.push("section = ?");
    params.push(filters.section);
  }
  if (filters.shape) {
    clauses.push("shape = ?");
    params.push(filters.shape);
  }
  if (filters.location) {
    clauses.push("location = ?");
    params.push(filters.location);
  }
  if (filters.plateType) {
    clauses.push("plate_type = ?");
    params.push(filters.plateType);
  }
  if (filters.q) {
    clauses.push("(plate_number LIKE ? OR location LIKE ? OR category LIKE ? OR plate_type LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like, like);
  }
  if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
    clauses.push("final_price >= ?");
    params.push(filters.minPrice);
  }
  if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
    clauses.push("final_price <= ?");
    params.push(filters.maxPrice);
  }
  if (filters.featured) clauses.push("featured = 1");

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const order = orders[filters.sort || "newest"] || orders.newest;
  const limit = Math.min(Math.max(filters.limit || 60, 1), 200);

  const rows = (
    await env.DB.prepare(`SELECT * FROM listings ${where} ORDER BY ${order} LIMIT ?`)
      .bind(...params, limit)
      .all()
  ).results as unknown as Listing[];
  return rows;
}

export async function getListing(env: Env, id: number): Promise<Listing | undefined> {
  const rows = (await env.DB.prepare("SELECT * FROM listings WHERE id = ?").bind(id).all())
    .results as unknown as Listing[];
  return rows[0];
}

export async function getListingBySlug(env: Env, slug: string): Promise<Listing | undefined> {
  const rows = (await env.DB.prepare("SELECT * FROM listings WHERE slug = ?").bind(slug).all())
    .results as unknown as Listing[];
  return rows[0];
}

export async function getListingByToken(env: Env, token: string): Promise<Listing | undefined> {
  const rows = (await env.DB.prepare("SELECT * FROM listings WHERE owner_token = ?").bind(token).all())
    .results as unknown as Listing[];
  return rows[0];
}

export async function countByStatus(env: Env): Promise<Record<string, number>> {
  const rows = (
    await env.DB.prepare("SELECT status, COUNT(*) AS n FROM listings GROUP BY status").all()
  ).results as Array<{ status: string; n: number }>;
  const result: Record<string, number> = {
    pending: 0,
    approved: 0,
    rejected: 0,
    sold: 0,
    expired: 0,
  };
  for (const row of rows) result[row.status] = row.n;
  return result;
}

export interface NewListing {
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
}

export async function createListing(
  env: Env,
  data: NewListing,
): Promise<{ id: number; slug: string; token: string }> {
  const token = randomToken(18);
  const slug = `${Date.now().toString(36)}-${randomToken(4)}`;
  const result = await env.DB.prepare(
    `INSERT INTO listings
     (slug, plate_number, plate_type, category, section, shape, current_bid, final_price,
      location, plate_image, phone, ownership_form, operator, number_location,
      operator_proof, notes, owner_token)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      slug,
      data.plate_number,
      data.plate_type,
      data.category,
      data.section,
      data.shape,
      data.current_bid,
      data.final_price,
      data.location,
      data.plate_image,
      data.phone,
      data.ownership_form,
      data.operator,
      data.number_location,
      data.operator_proof,
      data.notes,
      token,
    )
    .run();
  return { id: Number(result.meta?.last_row_id ?? 0), slug, token };
}

export async function updateListing(
  env: Env,
  id: number,
  patch: Partial<Omit<Listing, "id" | "slug" | "owner_token" | "created_at">>,
): Promise<void> {
  const keys = Object.keys(patch);
  if (!keys.length) return;
  const assignments = keys.map((key) => `${key} = ?`).join(", ");
  const values = keys.map((key) => (patch as Record<string, string | number>)[key]);
  await env.DB.prepare(`UPDATE listings SET ${assignments}, updated_at = datetime('now') WHERE id = ?`)
    .bind(...values, id)
    .run();
}

export async function setStatus(
  env: Env,
  id: number,
  status: ListingStatus,
  admin: string,
): Promise<void> {
  await env.DB.prepare(
    `UPDATE listings SET status = ?, reviewed_at = datetime('now'), reviewed_by = ?,
     updated_at = datetime('now') WHERE id = ?`,
  )
    .bind(status, admin, id)
    .run();
}

export async function incrementViews(env: Env, id: number): Promise<void> {
  await env.DB.prepare("UPDATE listings SET views = views + 1 WHERE id = ?").bind(id).run();
}

export async function removeListing(env: Env, listing: Listing): Promise<void> {
  await deleteListingFiles(env, listing);
  await env.DB.prepare("DELETE FROM listings WHERE id = ?").bind(listing.id).run();
}

export async function distinctLocations(env: Env): Promise<string[]> {
  const rows = (
    await env.DB.prepare(
      "SELECT DISTINCT location FROM listings WHERE status = 'approved' AND location != '' ORDER BY location",
    ).all()
  ).results as Array<{ location: string }>;
  return rows.map((row) => row.location);
}
