import { defineConfig } from '@playwright/test';

// Accessibility tests on the built site (build/), served by `vite preview`. CHROME_PATH
// may point at an installed Chrome or Chromium to skip Playwright's own download.
export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI ? [['list'], ['github']] : 'list',
	use: {
		baseURL: 'http://localhost:4173',
		browserName: 'chromium',
		launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}
	},
	webServer: {
		command: 'node node_modules/vite/bin/vite.js preview --port 4173 --strictPort',
		url: 'http://localhost:4173/',
		reuseExistingServer: !process.env.CI
	}
});
