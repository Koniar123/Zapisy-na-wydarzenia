// Konfiguracja Playwright.
// Przed testami Playwright sam buduje i uruchamia aplikację (webServer)
// na porcie 3100, z osobną bazą testową i osobnym katalogiem builda –
// dzięki temu testy nie psują danych z `npm run dev`.
import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // jedna baza SQLite – testy po kolei, bez wyścigów
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'pl-PL',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      DB_PATH: 'data/test.db',
      NEXT_DIST_DIR: '.next-test',
      SEED_DEMO_DATA: 'true',
    },
  },
});
