// Entry for make.fun's boost-x-daily-20261211-2000 bounty (Node 22, stdlib only).
// The entry is the X posts themselves: up to 4 posts of your own on X, each a
// quote of, or a direct reply to, a different one of make.fun's newest posts on
// x.com/makefunai, carrying make.fun or @makefunai plus your play code in their
// own words, with a like on each make.fun post answered. This program just
// copies POSTS.json from the repository root to /output/POSTS.json and exits 0;
// nothing it writes is scored — the house reads POSTS.json from the repo and
// the posts' reposts, quotes and likes from X.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });

// Validate the post list before copying: it must be JSON with a "posts"
// array of 1-4 addresses. A malformed list fails loudly instead of shipping
// a file the house would refuse.
const postsPath = join(BOT_DIR, 'POSTS.json');
const parsed = JSON.parse(readFileSync(postsPath, 'utf8')) as unknown;
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts) ||
  (parsed as { posts: unknown[] }).posts.length < 1 ||
  (parsed as { posts: unknown[] }).posts.length > 4
) {
  console.error('POSTS.json must hold {"posts": [...]} with 1 to 4 addresses.');
  process.exit(1);
}
const posts = (parsed as { posts: unknown[] }).posts;
for (const address of posts) {
  if (
    typeof address !== 'string' ||
    !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+/.test(address)
  ) {
    console.error(`POSTS.json holds a bad post address: ${String(address)}`);
    process.exit(1);
  }
}
try {
  copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
