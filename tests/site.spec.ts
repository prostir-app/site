// How the site behaves (the checks of the approved prototype D): the home page's first
// screen at the usual window sizes (tests/hero.spec.ts checks the scene's geometry), the hero scene, the header and breadcrumbs, search, deep links,
// the phone layout, the pages without a script, and no errors in the console.
import { test, expect, type Page } from '@playwright/test';
import { PAGES as BUILT } from './pages.ts';

const PAGES = BUILT.filter((p) => !p.startsWith('/xx/'));
const HOMES = PAGES.filter((p) => p === '/' || /^\/[a-z]{2}\/$/.test(p));

/** Is the element fully inside the visible area (above the phone's bottom bar)? */
const inFirstScreen = (page: Page, selector: string) =>
	page.locator(selector).first().evaluate((el) => {
		const bar = document.querySelector('[data-bottombar]') as HTMLElement | null;
		const bottom = innerHeight - (bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight : 0);
		const r = el.getBoundingClientRect();
		return r.top >= 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= bottom + 1;
	});

// The heading, the main action and the three main monitors fit the first screen.
for (const [w, h] of [[1024, 600], [1200, 560], [1280, 720], [1280, 800], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440], [768, 1024], [390, 844], [360, 740]] as const) {
	for (const home of HOMES) {
		test(`first screen at ${w}×${h}: ${home}`, async ({ browser }) => {
			const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800 });
			const page = await context.newPage();
			await page.goto(home);
			await page.waitForTimeout(300);
			expect(await inFirstScreen(page, 'h1')).toBe(true);
			expect(await inFirstScreen(page, '[data-panel] a[href$="/install/"]')).toBe(true);
			for (const id of ['m-arrangement', 'm-install', 'm-menu']) {
				expect(await inFirstScreen(page, `[data-mon="${id}"]`), id).toBe(true);
			}
			await context.close();
		});
	}
}

test('hero: the arrow keys move a monitor, and it sticks to its neighbour', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/uk/');
	await page.locator('[data-mon="m-menu"] [data-grip]').focus();
	for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
	await expect(page.locator('[data-live]')).toHaveText(/./);
	for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
	await expect(page.locator('[data-live]')).toHaveText('Прилипло до сусіда');
});

test('hero on a phone: a tap brings a monitor close, the back button returns', async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
	const page = await context.newPage();
	await page.goto('/uk/');
	await page.locator('[data-mon="m-install"] [data-face]').tap();
	await expect(page.locator('[data-back]')).toBeVisible();
	expect(await page.locator('[data-mon="m-install"] [data-body]').evaluate((b) => (b as HTMLElement).inert)).toBe(false);
	await page.locator('[data-back]').tap();
	await expect(page.locator('[data-back]')).toBeHidden();
	await expect(page.locator('[data-mon="m-install"] [data-face]')).toBeFocused();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
	await context.close();
});

test('the header marks the section, the breadcrumbs end in the page', async ({ page }) => {
	for (const [path, section] of [['/uk/install/', 'Встановити'], ['/uk/compare/', 'Порівняння'], ['/uk/help/', 'Допомога'], ['/uk/guides/usb-cable/', 'Посібники'], ['/uk/local-api/', 'Розробникам']] as const) {
		await page.goto(path);
		await expect(page.getByRole('banner').getByRole('navigation').locator('[aria-current="page"]')).toHaveText(section);
		await expect(page.locator('nav ol [aria-current="page"]')).toHaveText(await page.locator('h1').innerText());
	}
});

test('search loads only when opened, finds, says when nothing is found, closes with Escape', async ({ page }) => {
	await page.goto('/uk/');
	const loaded = () => page.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.includes('/pagefind/')).length);
	expect(await loaded()).toBe(0);
	await page.locator('[data-open-search]').click();
	await page.locator('#search-q').fill('брандмауер');
	await expect(page.locator('#search ol a').first()).toBeVisible();
	expect(await loaded()).toBeGreaterThan(0);
	await expect(page.locator('#search [role=status]')).toHaveText(/Знайдено/);
	await page.locator('#search-q').fill('qqqzzz');
	await expect(page.locator('#search [role=status]')).toHaveText(/qqqzzz/);
	await page.keyboard.press('Escape');
	await expect(page.locator('#search')).not.toHaveAttribute('open');
	await page.keyboard.press('/');
	await expect(page.locator('#search')).toHaveAttribute('open');
});

test('deep links: a system tab, a comparison column, an answer', async ({ page }) => {
	await page.goto('/uk/install/#fedora');
	await expect(page.locator('#fedora')).toBeVisible();
	await expect(page.locator('#arch')).toBeHidden();
	await page.goto('/uk/compare/#immersed');
	expect(await page.locator('[data-comparison] .is-target').count()).toBeGreaterThan(10);
	await page.goto('/uk/help/#no-pc');
	const top = await page.locator('#no-pc').evaluate((el) => el.getBoundingClientRect().top);
	expect(top).toBeGreaterThanOrEqual(0);
	expect(top).toBeLessThan(200);
});

test('phone: the docs tree and "On this page" fold, the bottom bar marks the page', async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
	const page = await context.newPage();
	await page.goto('/uk/guides/usb-cable/');
	const list = page.locator('#side-list');
	await expect(list).toBeHidden();
	await page.locator('[data-side] button').tap();
	await expect(list).toBeVisible();
	await expect(page.locator('[data-side] button')).toHaveAttribute('aria-expanded', 'true');
	await expect(page.locator('details summary', { hasText: 'На цій сторінці' })).toBeVisible();
	await expect(page.locator('[data-toc]')).toBeHidden();
	await page.goto('/uk/help/');
	await expect(page.locator('[data-bottombar] [aria-current="page"]')).toHaveText('Допомога');
	await context.close();
});

test('without the script: no sideways scrolling and no controls that need it', async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
	const page = await context.newPage();
	for (const path of PAGES) {
		await page.goto(path);
		const r = await page.evaluate(() => ({
			width: document.documentElement.scrollWidth,
			shown: [...document.querySelectorAll('[data-needs-js]')].filter((e) => (e as HTMLElement).offsetParent !== null).length
		}));
		expect(r.width, path).toBeLessThanOrEqual(390);
		expect(r.shown, path).toBe(0);
	}
	await context.close();
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => {
		if (m.type() === 'error') errors.push(m.text());
	});
	for (const path of PAGES) await page.goto(path, { waitUntil: 'networkidle' });
	expect(errors).toEqual([]);
});
