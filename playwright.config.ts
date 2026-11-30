import { defineConfig } from '@playwright/test';

// Set PW_CHROMIUM_PATH to use an already-installed Chromium instead of `npx playwright install`.
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    // Reference phone from Figma: 402 × 874.
    {
      name: 'phone',
      use: {
        browserName: 'chromium',
        viewport: { width: 402, height: 874 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: [
    {
      command: 'npm run build && npm run preview',
      url: 'http://localhost:4173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    // The two-phone demo (docs/demo-scenario.md §1): HTTPS + the shared demo server.
    {
      command:
        'npx vite build --mode demo --outDir dist-demo && npx vite preview --mode demo --outDir dist-demo --port 4174 --strictPort',
      url: 'https://localhost:4174',
      ignoreHTTPSErrors: true,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
