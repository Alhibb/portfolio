#!/usr/bin/env node
import { spawn } from 'node:child_process';
import path from 'node:path';

process.env.ASTRO_TELEMETRY_DISABLED = '1';
process.env.XDG_CONFIG_HOME = path.resolve('.cache/xdg-config');

const astroBin = path.resolve('node_modules/astro/astro.js');
const args = process.argv.slice(2);

const child = spawn(process.execPath, [astroBin, ...args], {
  stdio: 'inherit',
  env: process.env,
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
