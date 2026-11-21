import { defineConfig } from '@playwright/test';

// Tests on the built site (build/), served as GitHub Pages serves it (scripts/serve.js,
// which also serves the search index added after the build). CHROME_PATH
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
		command: 'node scripts/serve.js 4173',
		url: 'http://localhost:4173/',
		reuseExistingServer: !process.env.CI
	}
});
