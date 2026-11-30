import { defineConfig } from '@playwright/test';
import fs from 'node:fs';

const systemChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const hasSystemChrome = fs.existsSync(systemChrome);

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4322',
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
    env: { PORT: '4322' },
    url: 'http://127.0.0.1:4322/',
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
