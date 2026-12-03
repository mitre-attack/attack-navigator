import { defineConfig } from '@playwright/test';

const externalURL = process.env.E2E_BASE_URL;
const baseURL = new URL(externalURL || 'http://127.0.0.1:4173');
if (!baseURL.pathname.endsWith('/')) {
    baseURL.pathname += '/';
}

export default defineConfig({
    testDir: './e2e',
    testMatch: '**/*.spec.ts',
    outputDir: './tmp/playwright/test-results',
    workers: 1,
    retries: 0,
    use: {
        browserName: 'chromium',
        baseURL: baseURL.href,
        trace: 'retain-on-failure',
    },
    webServer: externalURL ? undefined : {
        command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory dist/browser',
        url: 'http://127.0.0.1:4173',
    },
});
