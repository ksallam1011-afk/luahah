// توليد 8 لوحات تجريبية على D1. التشغيل: node scripts/seed-demo.mjs
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const demos = [
  ["JDD 9023", "لوحات خصوصي", "private", "مميزة", "wide", "المدينة المنورة", 3500, 5000, 1, "0550000001", "stc"],
  ["1234 ABC", "نقل فردي", "transport-single", "نقل", "wide", "الرياض", 1200, 2500, 0, "0550000002", "mobily"],
  ["5566", "لوحات خصوصي", "private", "مميزة", "square", "جدة", 8000, 12000, 0, "0550000003", "stc"],
  ["7788 KSA", "نقل ثنائي", "transport-double", "نقل", "wide", "الدمام", 2200, 3400, 0, "0550000004", "orange"],
  ["9090", "لوحات خصوصي", "private", "نادرة", "square", "مكة المكرمة", 15000, 21000, 1, "0550000005", "stc"],
  ["3344", "نقل رباعي", "transport-quad", "نقل", "wide", "الرياض", 4000, 6500, 0, "0550000006", "mobily"],
  ["2211 D", "نقل ثلاثي", "transport-triple", "نقل", "wide", "الخبر", 2900, 4200, 0, "0550000007", "stc"],
  ["7007", "لوحات خصوصي", "private", "عادية", "wide", "الطائف", 1800, 3000, 0, "0550000008", "stc"],
];

const esc = (s) => String(s).replace(/'/g, "''");
const lines = ["DELETE FROM listings;"];
for (const d of demos) {
  const [plate, type, section, cat, shape, city, bid, price, featured, phone, op] = d;
  lines.push(
    `INSERT INTO listings (slug, plate_number, plate_type, category, section, shape, current_bid, final_price, location, phone, operator, number_location, notes, status, owner_token, featured, views) VALUES (` +
    `'${Date.now().toString(36)}-${randomBytes(3).toString("hex")}',` +
    `'${esc(plate)}','${esc(type)}','${esc(cat)}','${section}','${shape}',${bid},${price},'${esc(city)}',` +
    `'${phone}','${op}','${esc(city)}','لوحة تجريبية للعرض — تُحذف من لوحة المشرف','approved',` +
    `'${randomBytes(18).toString("hex")}',${featured},${Math.floor(Math.random() * 120) + 10});`,
  );
}

const sqlPath = join(process.cwd(), "d1-demo.sql");
writeFileSync(sqlPath, lines.join("\n"), "utf8");
console.log(`تم توليد ${demos.length} لوحة في ${sqlPath}`);

const result = spawnSync(
  "npx.cmd",
  ["wrangler", "d1", "execute", "luahah-db", "--remote", `"--file=${sqlPath}"`],
  { cwd: process.cwd(), stdio: "inherit", shell: true },
);
process.exit(result.status ?? 1);
