// Accessibility of every built page (check 7 of plans/site.md): axe-core in light and
// dark, with and without the script; keyboard use of the system tabs, Copy and the theme
// choice; skip link and landmarks; visible focus; tables; reduced motion; narrow screens.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAGES as BUILT, KIT } from './pages.ts';

// The pseudo language (/xx/) only finds strings written in code; it has no valid lang
// and is never published, so the accessibility checks skip it.
const PAGES = BUILT.filter((p) => !p.startsWith('/xx/'));

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function axe(page: Page) {
	const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
	return result.violations
		.filter((v) => v.impact === 'serious' || v.impact === 'critical')
		.map((v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.map((n) => n.target.join(' ')).join('\n    ')}`);
}

test('there are pages to test', () => {
	expect(PAGES).toContain('/');
});

for (const path of PAGES) {
	for (const colorScheme of ['light', 'dark'] as const) {
		test(`axe: ${path} ${colorScheme}`, async ({ browser }) => {
			const context = await browser.newContext({ colorScheme });
			const page = await context.newPage();
			await page.goto(path);
			expect(await axe(page)).toEqual([]);
			await context.close();
		});
	}

	// axe itself needs scripts, so here the page's scripts are kept from loading and the
	// page is put in its no-script state.
	test(`axe without the script: ${path}`, async ({ page }) => {
		await page.route(/\/(enhance|scene|sky)\.[\w-]+\.js$/, (route) => route.abort());
		await page.goto(path);
		await page.evaluate(() => document.documentElement.classList.remove('js'));
		await expect(page.locator('[data-theme-toggle]')).toBeHidden();
		expect(await axe(page)).toEqual([]);
	});

	test(`structure: ${path}`, async ({ page }) => {
		await page.goto(path);
		await expect(page.locator('h1')).toHaveCount(1);
		await expect(page.getByRole('banner')).toHaveCount(1);
		await expect(page.locator('main#main')).toHaveCount(1);
		await expect(page.getByRole('contentinfo')).toHaveCount(1);
		// Tables: a caption each, a scope on every header cell.
		for (const table of await page.locator('table').all()) {
			await expect(table.locator('caption')).toHaveCount(1);
		}
		await expect(page.locator('th:not([scope])')).toHaveCount(0);
	});

	test(`skip link: ${path}`, async ({ page }) => {
		await page.goto(path);
		await page.keyboard.press('Tab');
		const skip = page.locator('a[href="#main"]');
		await expect(skip).toBeFocused();
		await expect(skip).toBeInViewport();
		// drawn on top (not under the sticky header), with room around its words
		expect(
			await skip.evaluate((a) => {
				const r = a.getBoundingClientRect();
				const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
				const pad = parseFloat(getComputedStyle(a).paddingInlineStart);
				return a.contains(top) && pad >= 8 && r.height >= 24;
			})
		).toBe(true);
		await page.keyboard.press('Enter');
		await expect(page.locator('main#main')).toBeFocused();
	});

	test(`visible focus: ${path}`, async ({ page }) => {
		await page.goto(path);
		const seen = new Set<string>();
		for (let i = 0; i < 80; i++) {
			await page.keyboard.press('Tab');
			const info = await page.evaluate(() => {
				const el = document.activeElement as HTMLElement | null;
				if (!el || el === document.body) return null;
				const drawn = (s: CSSStyleDeclaration) => s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
				const next = el.nextElementSibling;
				// A card rings the whole card (focus-within) instead of its link.
				const ancestors: Element[] = [];
				for (let a = el.parentElement; a && ancestors.length < 4; a = a.parentElement) ancestors.push(a);
				const visible =
					drawn(getComputedStyle(el)) ||
					drawn(getComputedStyle(el, '::after')) ||
					(next !== null && drawn(getComputedStyle(next))) ||
					ancestors.some((a) => drawn(getComputedStyle(a)));
				return { key: el.outerHTML.slice(0, 120), visible };
			});
			if (!info || seen.has(info.key)) break;
			seen.add(info.key);
			expect(info.visible, `no visible focus on ${info.key}`).toBe(true);
		}
		expect(seen.size).toBeGreaterThan(1);
	});

	// 200 % zoom of a 1280 px window is a 640 px viewport; 320 px is the WCAG reflow size.
	for (const width of [640, 320]) {
		test(`no sideways scrolling at ${width} px: ${path}`, async ({ browser }) => {
			const context = await browser.newContext({ viewport: { width, height: 800 } });
			const page = await context.newPage();
			await page.goto(path);
			const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
			expect(overflow).toBeLessThanOrEqual(0);
			await context.close();
		});
	}

	test(`reduced motion: ${path}`, async ({ browser }) => {
		const context = await browser.newContext({ reducedMotion: 'reduce' });
		const page = await context.newPage();
		await page.goto(path);
		const slow = await page.evaluate(() =>
			[...document.querySelectorAll('*')].filter((el) =>
				getComputedStyle(el)
					.transitionDuration.split(',')
					.some((d) => parseFloat(d) > 0.001)
			).length
		);
		expect(slow).toBe(0);
		await context.close();
	});
}

// The rest needs the components, which the gallery has; it exists in every build but the
// published one.
test.describe('components', () => {
	test.skip(!PAGES.includes(KIT), 'no /_kit/ in this build');

	test('system tabs work with the keyboard and are remembered', async ({ page }) => {
		await page.goto(KIT);
		const group = page.locator('[data-os-tabs]').first();
		const tabs = group.getByRole('tab');
		await expect(group.getByRole('tablist')).toBeVisible();
		await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
		await expect(group.getByRole('tabpanel')).toHaveCount(1);

		await tabs.first().focus();
		await page.keyboard.press('ArrowRight');
		await expect(tabs.nth(1)).toBeFocused();
		await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
		await expect(tabs.first()).toHaveAttribute('aria-selected', 'false');
		await expect(tabs.first()).toHaveAttribute('tabindex', '-1');
		const panel = group.getByRole('tabpanel');
		await expect(panel).toHaveCount(1);
		await expect(panel).toHaveAttribute('data-os', 'fedora');

		await page.keyboard.press('End');
		await expect(tabs.last()).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(tabs.first()).toBeFocused();
		await page.keyboard.press('ArrowLeft');
		await expect(tabs.last()).toBeFocused();
		await page.keyboard.press('Home');
		await expect(tabs.first()).toBeFocused();

		// The choice is kept, and every group on the page follows it.
		await tabs.nth(2).click();
		await page.reload();
		for (const g of await page.locator('[data-os-tabs]').all()) {
			await expect(g.getByRole('tab', { selected: true })).toHaveText('openSUSE');
		}
	});

	test('on a phone the tabs are one row that scrolls to the chosen one', async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
		const page = await context.newPage();
		await page.goto(`${KIT}#nix`);
		const list = page.locator('[data-os-tabs]').first().getByRole('tablist');
		const tabs = list.getByRole('tab');
		const tops = await tabs.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
		expect(new Set(tops).size).toBe(1);
		expect(await list.evaluate((l) => l.scrollWidth > l.clientWidth)).toBe(true);
		await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
		const inside = await tabs.last().evaluate((t) => {
			const a = t.getBoundingClientRect();
			const b = (t.parentElement as HTMLElement).getBoundingClientRect();
			return a.left >= b.left && a.right <= b.right;
		});
		expect(inside).toBe(true);
		await context.close();
	});

	test('a link ending in #fedora opens Fedora', async ({ page }) => {
		await page.goto(`${KIT}#fedora`);
		const group = page.locator('[data-os-tabs]').first();
		await expect(group.getByRole('tab', { selected: true })).toHaveText('Fedora');
	});

	test('without the script every system is shown with its heading', async ({ browser }) => {
		const context = await browser.newContext({ javaScriptEnabled: false });
		const page = await context.newPage();
		await page.goto(KIT);
		const group = page.locator('[data-os-tabs]').first();
		await expect(group.getByRole('tablist')).toBeHidden();
		await expect(group.locator('[data-os]')).toHaveCount(5);
		for (const panel of await group.locator('[data-os]').all()) await expect(panel).toBeVisible();
		await expect(group.getByRole('heading', { name: 'Fedora' })).toBeVisible();
		await expect(page.locator('[data-copy]').first()).toBeHidden();
		await context.close();
	});

	test('Copy copies the commands without prompts', async ({ browser }) => {
		const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
		const page = await context.newPage();
		await page.goto(KIT);
		const block = page.locator('[data-code]').first();
		const copy = block.getByRole('button', { name: 'Copy' });
		await copy.focus();
		await page.keyboard.press('Enter');
		await expect(block.getByRole('button', { name: 'Copied' })).toBeVisible();
		await expect(block.getByRole('status')).toHaveText('Copied');
		const text = await page.evaluate(() => navigator.clipboard.readText());
		expect(text).toContain('sudo dnf install prostir');
		expect(text).not.toContain('$ ');
		await context.close();
	});

	test('theme and palette are chosen with the keyboard and remembered', async ({ page }) => {
		await page.goto(KIT);
		const toggle = page.locator('[data-theme-toggle]');
		await expect(toggle).toHaveAttribute('aria-label', /: As in the system$/);
		await toggle.focus();
		await page.keyboard.press('Enter');
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
		await expect(toggle).toHaveAttribute('aria-label', /: Light$/);
		await page.keyboard.press('Enter');
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

		await page.locator('input[name="palette"][value="ink"]').focus();
		await page.keyboard.press('ArrowRight');
		await expect(page.locator('html')).toHaveAttribute('data-palette', 'graphite');

		await page.reload();
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
		await expect(page.locator('html')).toHaveAttribute('data-palette', 'graphite');
		await expect(page.locator('input[name="palette"][value="graphite"]')).toBeChecked();
		expect(await axe(page)).toEqual([]);

		await toggle.click();
		await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
	});
});
