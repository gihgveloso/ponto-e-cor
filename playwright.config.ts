import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: { baseURL: 'http://localhost:5174', ...devices['Pixel 7'] },
  webServer: {
    command: 'npx vite --port 5174 --strictPort',
    url: 'http://localhost:5174',
    reuseExistingServer: false,
    env: { VITE_SUPABASE_URL: 'https://teste.supabase.co', VITE_SUPABASE_ANON_KEY: 'anon-teste' },
  },
});
