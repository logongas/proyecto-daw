import { defineConfig, devices } from '@playwright/test';

// La URL de la app la pone quien lanza Playwright en E2E_BASE_URL (la de front en "just info").
const baseURL = process.env['E2E_BASE_URL'];
if (!baseURL) {
  throw new Error('Falta E2E_BASE_URL: pon la URL de front de "just info"');
}

export default defineConfig({
  testDir: './e2e',
  // Los tests se ejecutan en secuencia: comparten una sola app y sus datos.
  fullyParallel: false,
  workers: 1,
  // Un reintento esconde un fallo.
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
