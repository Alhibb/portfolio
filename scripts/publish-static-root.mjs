#!/usr/bin/env node
/**
 * Publishes the validated static build (dist/) into the web root directory
 * so Apache / WAMP hosting serving the workspace root directly serves V2.0
 * without requiring DocumentRoot changes, while preserving source directories.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');
const ROOT = process.cwd();

const entries = await fs.readdir(DIST, { withFileTypes: true });
for (const entry of entries) {
  const srcPath = path.join(DIST, entry.name);
  const destPath = path.join(ROOT, entry.name);
  await fs.cp(srcPath, destPath, { recursive: true, force: true });
}

console.log(`[sync:root] Published ${entries.length} static build entries from dist/ to workspace root.`);
