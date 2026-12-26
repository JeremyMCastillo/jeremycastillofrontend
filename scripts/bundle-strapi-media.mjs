#!/usr/bin/env node
// Copies every Strapi upload that the static export references into
// build/uploads, so the live site never loads images from the CMS.
//
// Runs after `next build` (see "postbuild" in package.json). It only does
// anything when NEXT_PUBLIC_BUNDLE_MEDIA is "true"; then lib/media.js writes
// media URLs as site-relative "/uploads/..." paths, and this script fetches
// each one from NEXT_PUBLIC_STRAPI_API_URL.
//
// Env:
//   NEXT_PUBLIC_BUNDLE_MEDIA      "true" to bundle media (set in .env.production)
//   NEXT_PUBLIC_STRAPI_API_URL    Strapi base URL to download from
//   BUILD_DIR                     export folder (default: build)
//   STRAPI_MEDIA_ALLOW_MISSING    "true" to warn instead of failing on a 404

import { promises as fs } from "node:fs";
import path from "node:path";

// Next only loads .env files into its own process, so read the same
// two values from .env.production / .env when they aren't already set.
async function loadEnvFile(file) {
  try {
    const text = await fs.readFile(file, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // file is optional
  }
}

const MEDIA_RE = /\/uploads\/[A-Za-z0-9._~%\-\/]+\.[A-Za-z0-9]{2,5}/g;
const SCAN_EXT = new Set([".html", ".json", ".js", ".txt", ".xml", ".css"]);

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  await loadEnvFile(".env.production");
  await loadEnvFile(".env");

  if (process.env.NEXT_PUBLIC_BUNDLE_MEDIA !== "true") {
    console.log("bundle-strapi-media: NEXT_PUBLIC_BUNDLE_MEDIA is not true, skipping");
    return;
  }

  const buildDir = path.resolve(process.env.BUILD_DIR || "build");
  const strapi = (process.env.NEXT_PUBLIC_STRAPI_API_URL || "").replace(/\/+$/, "");
  const allowMissing = process.env.STRAPI_MEDIA_ALLOW_MISSING === "true";
  if (!strapi) throw new Error("NEXT_PUBLIC_STRAPI_API_URL is not set");
  if (!(await exists(buildDir))) throw new Error(`${buildDir} not found; run next build first`);

  const paths = new Set();
  for await (const file of walk(buildDir)) {
    if (file.startsWith(path.join(buildDir, "uploads") + path.sep)) continue;
    if (!SCAN_EXT.has(path.extname(file))) continue;
    const text = await fs.readFile(file, "utf8");
    for (const m of text.matchAll(MEDIA_RE)) paths.add(m[0]);
  }

  const list = [...paths].filter((p) => !p.includes(".."));
  console.log(`bundle-strapi-media: ${list.length} file(s) referenced`);

  const failures = [];
  let copied = 0;
  const queue = [...list];
  async function worker() {
    while (queue.length) {
      const urlPath = queue.shift();
      const dest = path.join(buildDir, decodeURIComponent(urlPath));
      if (!dest.startsWith(buildDir + path.sep)) continue;
      if (await exists(dest)) continue;
      try {
        const res = await fetch(strapi + urlPath);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await fs.mkdir(path.dirname(dest), { recursive: true });
        await fs.writeFile(dest, Buffer.from(await res.arrayBuffer()));
        copied++;
      } catch (err) {
        failures.push(`${urlPath}: ${err.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));

  console.log(`bundle-strapi-media: copied ${copied} file(s) into ${path.relative(process.cwd(), buildDir)}/uploads`);
  if (failures.length) {
    const msg = `bundle-strapi-media: ${failures.length} file(s) failed\n  ${failures.join("\n  ")}`;
    if (allowMissing) console.warn(msg);
    else throw new Error(msg);
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
