#!/usr/bin/env node
// ext-buckets.mjs
// Crawl a folder, group files by extension, and create per-extension folders of symlinks.
// Node 24+, ESM. Uses: fdir, yargs

import { mkdir, stat, symlink, unlink, lstat } from "node:fs/promises";
import { dirname, extname, join, relative, resolve, sep, basename } from "node:path";
import yargs from "yargs/yargs";
import { hideBin } from "yargs/helpers";
import { fdir } from "fdir";

const argv = yargs(hideBin(process.argv))
  .scriptName("ext-buckets")
  .usage("$0 --src <dir> --out <dir> [--dry-run]")
  .option("src", { type: "string", demandOption: true, describe: "Source directory to crawl" })
  .option("out", { type: "string", demandOption: true, describe: "Output directory for extension folders" })
  .option("dry-run", { type: "boolean", default: false, describe: "List planned work and timing only" })
  .option("follow-symlinks", { type: "boolean", default: false, describe: "Follow symlinks when crawling" })
  .help()
  .strict()
  .parse();

const SRC = resolve(argv.src);
const OUT = resolve(argv.out);
const DRY = argv["dry-run"];
const FOLLOW = argv["follow-symlinks"];

function normExt(name) {
  const e = extname(name).toLowerCase();
  if (!e) return "__noext";
  return e.startsWith(".") ? e.slice(1) : e;
}

async function pathIsDir(p) {
  try {
    const s = await stat(p);
    return s.isDirectory();
  } catch {
    return false;
  }
}

async function ensureDir(p) {
  await mkdir(p, { recursive: true });
}

async function safeSymlink(target, linkPath) {
  // If link exists, replace it if it's a symlink; if a regular file/dir, skip to avoid clobbering.
  try {
    const s = await lstat(linkPath);
    if (s.isSymbolicLink()) {
      await unlink(linkPath);
    } else {
      // Don't overwrite real files/dirs
      return;
    }
  } catch { /* nothing */ }
  await symlink(target, linkPath, "file");
}

async function main() {
  const t0 = process.hrtime.bigint();

  if (!(await pathIsDir(SRC))) {
    console.error(`Source is not a directory: ${SRC}`);
    process.exit(1);
  }

  // Crawl files with fdir
  const files = await new fdir()
    .withFullPaths()
    .withSymlinks({ resolvePaths: true })
    .crawl(SRC)
    .withPromise();

  // Tally by extension
  const byExt = new Map(); // ext -> string[]
  for (const f of files) {
    const ext = normExt(f);
    const arr = byExt.get(ext) || [];
    arr.push(f);
    byExt.set(ext, arr);
  }

  // Dry run summary
  if (DRY) {
    console.log(`Dry run: planning flat symlink buckets for ${files.length} files from:\n  ${SRC}\ninto:\n  ${OUT}\n`);
    const rows = [...byExt.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .map(([ext, arr]) => ({ ext, count: arr.length, folder: join(OUT, ext) }));
    for (const r of rows) {
      console.log(`${r.ext.padEnd(12)} -> ${r.folder}  (${r.count} files, flat structure)`);
    }
    const t1 = process.hrtime.bigint();
    const ms = Number(t1 - t0) / 1e6;
    console.log(`\nWould create ${rows.length} extension folders with flat file structure. Elapsed (dry): ${ms.toFixed(2)} ms`);
    return;
  }

  // Ensure OUT exists
  await ensureDir(OUT);

  // Create per-extension folders and symlinks in flat structure
  for (const [ext, arr] of byExt) {
    const extDir = join(OUT, ext);
    await ensureDir(extDir);

    for (const srcFile of arr) {
      const rel = relative(SRC, srcFile); // e.g., "a/b/c.txt"
      const fileName = basename(srcFile);
      
      // Create unique filename if there are conflicts by including path info
      let linkName = fileName;
      if (dirname(rel) !== ".") {
        // Replace path separators with underscores to create unique names
        const pathPrefix = dirname(rel).replace(/[\/\\]/g, "_");
        const nameWithoutExt = fileName.replace(/\.[^/.]+$/, "");
        const fileExt = extname(fileName);
        linkName = `${pathPrefix}_${nameWithoutExt}${fileExt}`;
      }
      
      const linkPath = join(extDir, linkName);
      await safeSymlink(srcFile, linkPath);
    }
  }

  const t1 = process.hrtime.bigint();
  const ms = Number(t1 - t0) / 1e6;
  console.log(`Done. Bucketed ${files.length} files into ${byExt.size} extension folders at:\n  ${OUT}\nElapsed: ${ms.toFixed(2)} ms`);
}

main().catch((err) => {
  console.error(err?.stack || err?.message || String(err));
  process.exit(1);
});