import { defineConfig } from '@playwright/test';
import fs from 'node:fs';

const systemChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const hasSystemChrome = fs.existsSync(systemChrome);

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4321',
    headless: true,
    ...(hasSystemChrome
      ? {
          launchOptions: {
            executablePath: systemChrome,
            args: ['--no-sandbox', '--disable-gpu', '--no-proxy-server'],
          },
        }
      : {}),
  },
  webServer: {
    command: 'node scripts/serve-dist.mjs',
    url: 'http://127.0.0.1:4321/',
    reuseExistingServer: !process.env.CI,
    timeout: 20_000,
  },
});
