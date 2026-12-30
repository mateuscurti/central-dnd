const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  globalSetup: './regras-no-emulador.js',
  fullyParallel: true,
  workers: 3,
  timeout: 60000,
  expect: { timeout: 8000 },
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { viewport: { width: 1366, height: 800 }, locale: 'pt-BR', actionTimeout: 8000, screenshot: 'only-on-failure',
    // o site é entregue sem servidor; sem isto o Chromium não o deixa falar com o emulador em 127.0.0.1
    launchOptions: { args: ['--disable-features=LocalNetworkAccessChecks'] } },
});
