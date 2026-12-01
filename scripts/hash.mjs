import { webcrypto } from "node:crypto";
const password = process.argv[2] || "admin123";
const salt = webcrypto.getRandomValues(new Uint8Array(16));
const key = await webcrypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
const bits = await webcrypto.subtle.deriveBits(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 },
  key,
  256,
);
const hex = [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
console.log(`pbkdf2$100000$${Buffer.from(salt).toString("hex")}$${hex}`);
