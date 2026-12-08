#!/usr/bin/env node
/**
 * Generate a batch of offline-verifiable CardCraft Studio Pro license keys
 * ready to paste into Gumroad, LemonSqueezy, 爱发电, or 闲鱼 auto-delivery.
 *
 * Usage: node tools/generate-keys.mjs 100
 */
import crypto from "node:crypto";
import { generateProKey, verifyProLicense } from "../js/license.js";

const count = Math.max(1, Math.min(2000, Number(process.argv[2]) || 50));
const keys = new Set();

while (keys.size < count) {
  const seed = crypto.randomBytes(4).toString("hex").toUpperCase();
  const key = generateProKey(seed);
  if (!verifyProLicense(key).valid) {
    throw new Error(`Generated invalid key: ${key}`);
  }
  keys.add(key);
}

for (const k of keys) {
  console.log(k);
}
