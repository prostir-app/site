// The hero scene's geometry at the window sizes people have, and moving its monitors.
// Monitors stand on an arc and never touch (a gap between neighbours, also after a drag
// into one); the captions of their frames never cover each other; the controls on the
// floor and in the header are never cut by the window or laid over a monitor or the words.
import { test, expect, type Page } from '@playwright/test';

const SIZES = [[1024, 600], [1200, 560], [1280, 720], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440], [820, 1180], [390, 844], [360, 740]] as const;

/** What is wrong with the scene as it is drawn now; empty when nothing. */
const problems = (page: Page, fresh: boolean) =>
	page.evaluate((fresh) => {
		type Box = { l: number; r: number; t: number; b: number };
		const box = (el: Element): Box => {
			const r = el.getBoundingClientRect();
			return { l: r.left, r: r.right, t: r.top, b: r.bottom };
		};
		const hit = (a: Box, c: Box, e = 0.5) => a.l < c.r - e && c.l < a.r - e && a.t < c.b - e && c.t < a.b - e;
		const out: string[] = [];
		const scene = document.querySelector('[data-scene]') as HTMLElement;
		const compact = scene.classList.contains('is-compact');
		const yaw = parseFloat(getComputedStyle(document.querySelector('[data-world]')!).getPropertyValue('--yaw')) || 0;
		const mons = [...document.querySelectorAll<HTMLElement>('[data-mon]')].map((el) => {
			const cs = getComputedStyle(el);
			const R = parseFloat(cs.getPropertyValue('--r'));
			return {
				el,
				id: el.dataset.mon!,
				place: Number(el.dataset.place),
				th: -parseFloat(cs.getPropertyValue('--th')),
				y: parseFloat(cs.getPropertyValue('--y')) || 0,
				h: el.offsetHeight,
				a: (Math.atan(el.offsetWidth / 2 / R) * 180) / Math.PI,
				box: box(el)
			};
		});
		// on the arc: neighbours in the same row keep a gap
		for (const m of mons)
			for (const n of mons) {
				if (m.place >= n.place) continue;
				const row = m.y - m.h < n.y && n.y - n.h < m.y;
				// drawn edge to edge at most: a point at angle t is drawn at P * tan(t), so
				// edges at angles apart are drawn apart
				if (row && Math.abs(m.th - n.th) < m.a + n.a - 1e-3) out.push(`${m.id} cuts into ${n.id}`);
			}
		// what is drawn: a monitor behind the viewer is not
		const seen = mons.filter((m) => Math.abs(m.th - yaw) < 80);
		if (!compact) {
			const caps = seen.flatMap((m) => [...m.el.querySelectorAll('[data-grip] > *')].map((c) => ({ id: m.id, b: box(c) })));
			for (const c of caps) for (const d of caps) if (c.id < d.id && hit(c.b, d.b)) out.push(`caption of ${c.id} over ${d.id}`);
		}
		const W = document.documentElement.clientWidth;
		const sb = box(scene);
		for (const el of document.querySelectorAll<HTMLElement>('[data-foot] button, [data-header] a, [data-header] button, [data-bottombar] a, [data-bottombar] button')) {
			if (!el.offsetParent) continue;
			const r = box(el);
			const name = (el.textContent?.trim() || el.getAttribute('aria-label') || '').slice(0, 24);
			if (r.r > W + 0.5 || r.l < -0.5 || (el.closest('[data-foot]') && (r.r > sb.r + 0.5 || r.l < sb.l - 0.5))) out.push(`cut: ${name}`);
			if (el.scrollWidth > el.clientWidth + 1) out.push(`text cut: ${name}`);
		}
		const controls = document.querySelector('[data-foot] .controls');
		if (controls && (controls as HTMLElement).offsetParent) {
			const fb = box(controls);
			if (hit(fb, box(document.querySelector('[data-panel]')!), 1)) out.push('floor controls over the words');
			for (const m of seen) if (hit(fb, m.box, 1)) out.push(`floor controls over ${m.id}`);
		}
		for (const m of seen) if (m.box.b > sb.b + 0.5) out.push(`${m.id} below the scene`);
		if (fresh)
			for (const m of mons.filter((m) => Math.abs(m.place) <= 1))
				if (m.box.l < -1 || m.box.r > W + 1) out.push(`${m.id} off the screen`);
		return out;
	}, fresh);

/** A point of a monitor that is not one of its controls, or null when none is in view. */
const freePoint = (page: Page, id: string) =>
	page.locator(`[data-mon="${id}"]`).evaluate((m) => {
		const r = m.getBoundingClientRect();
		for (let fy = 0.08; fy < 0.95; fy += 0.07)
			for (let fx = 0.2; fx < 0.85; fx += 0.1) {
				const x = r.left + r.width * fx;
				const y = r.top + r.height * fy;
				const t = document.elementFromPoint(x, y);
				if (t && m.contains(t) && !t.closest('a, button, input, select, textarea, label, video, pre, [role="tab"], [data-face]')) return { x, y };
			}
		return null;
	});

const angle = (page: Page, id: string) =>
	page.locator(`[data-mon="${id}"]`).evaluate((m) => -parseFloat(getComputedStyle(m).getPropertyValue('--th')));
/** Where a monitor stands: its angle on the arc and its height above the floor. */
const place = (page: Page, id: string) =>
	page.locator(`[data-mon="${id}"]`).evaluate((m) => `${m.style.getPropertyValue('--th')} ${m.style.getPropertyValue('--y')}`);
/** Reset the layout (a phone has no such button: there the monitors do not move far). */
async function reset(page: Page) {
	const b = page.locator('[data-reset]');
	if (await b.isVisible()) await b.click();
}

async function drag(page: Page, from: { x: number; y: number }, dx: number, dy: number) {
	await page.mouse.move(from.x, from.y);
	await page.mouse.down();
	for (let s = 1; s <= 8; s++) await page.mouse.move(from.x + (dx * s) / 8, from.y + (dy * s) / 8);
	await page.mouse.up();
	await page.waitForTimeout(150);
}

for (const [w, h] of SIZES) {
	for (const home of ['/', '/uk/']) {
		test(`hero at ${w}×${h}: ${home}`, async ({ browser }) => {
			const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 820 });
			const page = await context.newPage();
			await page.goto(home);
			await page.waitForTimeout(300);
			expect(await problems(page, true)).toEqual([]);
			if (w >= 820) {
				// each monitor in view, dragged by its body left, then right into its
				// neighbours, then up: never touching, nothing cut
				for (const id of ['m-video', 'm-arrangement', 'm-install', 'm-menu', 'm-desktop']) {
					for (const [dx, dy] of [[-w * 0.3, 0], [w * 0.45, -40]] as const) {
						const pt = await freePoint(page, id);
						if (!pt) break;
						await drag(page, pt, dx, dy);
						expect(await problems(page, false), `${id} dragged by ${Math.round(dx)}`).toEqual([]);
					}
				}
				await reset(page);
				await page.setViewportSize({ width: Math.round(w * 0.85), height: h });
				await page.waitForTimeout(400);
				await reset(page);
				expect(await problems(page, true), 'after a resize').toEqual([]);
			}
			await context.close();
		});
	}
}

test('hero: a monitor moves by any part that is not a control, and stops at its neighbour', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/uk/');
	await expect(page.locator('[data-mon="m-install"]')).toHaveCSS('cursor', 'grab');
	// a press on a control (a system's chip) does not move the monitor
	const before = await place(page, 'm-install');
	const chip = await page.locator('[data-mon="m-install"] [data-os-chip]').nth(1).boundingBox();
	await drag(page, { x: chip!.x + chip!.width / 2, y: chip!.y + chip!.height / 2 }, 200, -100);
	expect(await place(page, 'm-install')).toBe(before);
	// its body does (up: at the sides its neighbours hold it)
	await drag(page, (await freePoint(page, 'm-install'))!, 0, -100);
	expect(await place(page, 'm-install')).not.toBe(before);
	// into the neighbour: it stops at its edge with the gap, and the magnet holds it there
	await drag(page, (await freePoint(page, 'm-install'))!, 500, 0);
	await expect(page.locator('[data-live]')).toHaveText(/./);
	expect(await problems(page, false)).toEqual([]);
	// the view does not turn when a side monitor is pressed with the mouse
	await reset(page);
	await drag(page, (await freePoint(page, 'm-menu'))!, 30, 0);
	expect(await page.locator('[data-world]').evaluate((x) => getComputedStyle(x).getPropertyValue('--yaw'))).toBe('0.00deg');
});

/** How many pixels differ between two screenshots, outside the given boxes. */
const differ = (page: Page, a: Buffer, b: Buffer, skip: { x: number; y: number; width: number; height: number }[] = []) =>
	page.evaluate(
		async ({ a, b, skip }) => {
			const load = (src: string) =>
				new Promise<ImageData>((done) => {
					const img = new Image();
					img.onload = () => {
						const c = document.createElement('canvas');
						c.width = img.width;
						c.height = img.height;
						const g = c.getContext('2d')!;
						g.drawImage(img, 0, 0);
						done(g.getImageData(0, 0, img.width, img.height));
					};
					img.src = `data:image/png;base64,${src}`;
				});
			const [x, y] = await Promise.all([load(a), load(b)]);
			let n = 0;
			for (let i = 0; i < x.data.length; i += 4) {
				const px = (i / 4) % x.width;
				const py = Math.floor(i / 4 / x.width);
				if (skip.some((r) => px >= r.x - 3 && px <= r.x + r.width + 3 && py >= r.y - 3 && py <= r.y + r.height + 3)) continue;
				const d = Math.max(...[0, 1, 2].map((k) => Math.abs((x.data[i + k] ?? 0) - (y.data[i + k] ?? 0))));
				if (d > 24) n++;
			}
			return n;
		},
		{ a: a.toString('base64'), b: b.toString('base64'), skip }
	);

for (const [w, h] of [[980, 700], [1200, 560], [1440, 900]] as const) {
	test(`hero at ${w}×${h}: a monitor let go by its neighbour sticks edge to edge, a hairline apart`, async ({ browser }) => {
		const context = await browser.newContext({ viewport: { width: w, height: h } });
		const page = await context.newPage();
		await page.goto('/uk/');
		await page.waitForTimeout(300);
		// away from the one in front, then back into it
		for (const dx of [-120, 400]) await drag(page, (await freePoint(page, 'm-arrangement'))!, dx, 0);
		await expect(page.locator('[data-live]')).toHaveText('Прилипло до сусіда');
		const a = (await page.locator('[data-mon="m-arrangement"]').boundingBox())!;
		const b = (await page.locator('[data-mon="m-install"]').boundingBox())!;
		const gap = b.x - (a.x + a.width);
		expect(gap, 'the gap on the screen, px').toBeGreaterThanOrEqual(-0.5);
		expect(gap, 'the gap on the screen, px').toBeLessThanOrEqual(5);
		expect(await problems(page, false)).toEqual([]);
		await context.close();
	});
}

test('hero: nothing is drawn outside the monitors, and moving them leaves no trace', async ({ page }) => {
	await page.setViewportSize({ width: 1200, height: 700 });
	await page.goto('/uk/');
	await page.waitForTimeout(400);
	const scene = page.locator('[data-scene]');
	const fresh = await scene.screenshot();
	// the monitors hidden: what changes is inside their outlines only
	const boxes = await page.$$eval('[data-mon]', (els) => {
		const s = document.querySelector('[data-scene]')!.getBoundingClientRect();
		return els.map((e) => {
			const r = e.getBoundingClientRect();
			return { x: r.left - s.left, y: r.top - s.top, width: r.width, height: r.height };
		});
	});
	const show = (v: string) => page.$$eval('[data-mon]', (els, v) => els.forEach((e) => ((e as HTMLElement).style.visibility = v)), v);
	await show('hidden');
	const empty = await scene.screenshot();
	expect(await differ(page, fresh, empty, boxes), 'pixels drawn outside the monitors').toBe(0);
	await show('');
	// move them about, hover one, put them back: the scene is drawn as at the start
	for (const id of ['m-arrangement', 'm-install', 'm-menu']) {
		const pt = await freePoint(page, id);
		if (pt) await drag(page, pt, 140, -30);
	}
	await page.mouse.move(600, 300);
	await page.waitForTimeout(200);
	await reset(page);
	await page.mouse.move(5, 80);
	await page.waitForTimeout(500);
	expect(await differ(page, fresh, await scene.screenshot()), 'pixels that differ after moving and putting back').toBe(0);
});

test('hero: Enter on a frame picks the monitor up, arrows move it, Enter puts it down', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/uk/');
	const grip = page.locator('[data-mon="m-menu"] [data-grip]');
	await grip.focus();
	await page.keyboard.press('Enter');
	await expect(page.locator('[data-mon="m-menu"]')).toHaveClass(/is-drag/);
	await expect(page.locator('[data-live]')).toHaveText(/Монітор піднято/);
	const before = await angle(page, 'm-menu');
	for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
	expect(await angle(page, 'm-menu')).toBeGreaterThan(before);
	await page.keyboard.press('Enter');
	await expect(page.locator('[data-mon="m-menu"]')).not.toHaveClass(/is-drag/);
	expect(await problems(page, false)).toEqual([]);
});
