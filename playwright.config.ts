import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 1,
  workers: 1,
  reporter: [
    ['html'],
  ],
  use: {
    // Descomentar para ver el navegador en acción.
    // headless: false,
    screenshot: 'on',
    video: 'on',
    // Descomentar para ralentizar la ejecución y observar mejor lo que ocurre en el navegador.
    // launchOptions: {
    //   slowMo: 800,
    // },
  },
  projects: [
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.saucedemo.com',
        viewport: { width: 1280, height: 720 },
        testIdAttribute: 'data-test',
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: 'https://petstore.swagger.io/v2/',
        extraHTTPHeaders: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      },
    },
  ],
});
