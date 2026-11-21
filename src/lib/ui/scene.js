// The hero scene of the home page (HeroScene, Monitor). The three main monitors are
// placed on an arc to fill the first screen between the words above and the floor below
// (or to the right of the words in a short wide window); two more wait at the sides. As
// in Prostir, monitors never overlap: a thin gap always separates neighbours. Narrow
// screens get small monitors with big labels. With reduced motion the scene stays a flat
// grid. What the hands do (scene-hands.js: dragging, the magnet, keys, looking around,
// bringing a monitor close on a phone) loads when the browser is idle or at the first
// sign of a visitor, and so does the sky (sky.js, WebGL).
(() => {
	const found = /** @type {HTMLElement | null} */ (document.querySelector('[data-scene]'));
	if (!found) return;
	const scene = found;
	const q = (/** @type {string} */ s) => /** @type {HTMLElement} */ (scene.querySelector(s));
	const world = q('[data-world]');
	const panel = q('[data-panel]');
	const foot = q('[data-foot]');
	const live = q('[data-live]');
	const back = /** @type {HTMLButtonElement} */ (q('[data-back]'));
	const { abs, max, min, sign, sin, cos, atan, round, PI } = Math;
	const DEG = 180 / PI;
	// Seen from the middle of the arc, a point at angle t is drawn at P * tan(t) across the
	// screen whatever its distance: so two monitors whose edges are at angles a hair apart
	// are drawn a hair apart, and never cut into each other. Glued neighbours keep that
	// hairline, like the bezels of two monitors side by side; the layout at the start
	// keeps a natural spacing.
	/** The hairline between glued neighbours, px on the screen. */
	const HAIR = 2;
	/** The spacing of the layout at the start, px on the screen. */
	const SPACING = 12;
	const px = (/** @type {number} */ n) => atan(n / S.P) * DEG;

	/** @typedef {import('./scene-types').Mon} Mon */
	/** @typedef {import('./scene-types').State} State */
	/** @typedef {import('./scene-types').Api} Api */
	/** @type {Mon[]} */
	const mons = [...world.querySelectorAll('[data-mon]')].map((node) => {
		const el = /** @type {HTMLElement} */ (node);
		return {
			el,
			slot: Number(el.dataset.place),
			bar: /** @type {HTMLElement} */ (el.querySelector('[data-grip]')),
			face: /** @type {HTMLElement} */ (el.querySelector('[data-face]')),
			body: /** @type {HTMLElement} */ (el.querySelector('[data-body]')),
			th: 0, y: 0, a: 0, w: 0, h: 0, rf: 0, dragged: false
		};
	});
	const main = (/** @type {Mon} */ m) => abs(m.slot) <= 1;
	/** @type {State} Shared with sky.js. */
	const S = { yaw: 0, P: 1000, R: 1100, s: 0.9, oy: 500, cx: 500, compact: false, focus: null, mons };
	/** @type {{ draw: () => void } | null} */
	let sky = null;
	const redraw = () => sky?.draw();
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let sayT;
	const say = (/** @type {string | undefined} */ t) => {
		clearTimeout(sayT);
		sayT = setTimeout(() => (live.textContent = t ?? ''), 250);
	};

	/** Sets a custom property. @param {HTMLElement} el @param {string} k @param {string} v */
	const css = (el, k, v) => el.style.setProperty(k, v);
	const apply = (/** @type {Mon} */ m) => {
		css(m.el, '--th', `${(-m.th).toFixed(2)}deg`);
		css(m.el, '--y', `${m.y.toFixed(1)}px`);
		css(m.el, '--r', `${(m === S.focus ? m.rf : S.R).toFixed(1)}px`);
	};
	const setYaw = (/** @type {number} */ y) => {
		S.yaw = max(-110, min(110, y));
		css(world, '--yaw', `${S.yaw.toFixed(2)}deg`);
		redraw();
	};
	const visibleH = () => {
		const head = /** @type {HTMLElement | null} */ (document.querySelector('[data-header]'))?.offsetHeight ?? 0;
		const bar = /** @type {HTMLElement | null} */ (document.querySelector('[data-bottombar]'));
		const bb = bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight : 0;
		return innerHeight - head - bb;
	};

	// Do two monitors share height? A monitor stands on its bottom edge at y: on the
	// floor (0) or raised above it (below zero), never sunk into it.
	const sameRow = (/** @type {Mon} */ m, /** @type {Mon} */ n) => m.y - m.h < n.y - 8 && n.y - n.h < m.y - 8;
	/** The distance between the centres of two glued neighbours, degrees. */
	const span = (/** @type {Mon} */ m, /** @type {Mon} */ n) => m.a + n.a + px(HAIR);

	/**
	 * No overlap: a monitor that would overlap another in the same row is pushed to the
	 * nearest free place, on the side it came from.
	 * @param {Mon} m @param {number} from the angle it moved from
	 */
	function resolve(m, from) {
		// nor does it pass through one on its way (a quick move jumps far in one step)
		for (const n of mons) {
			if (n === m || !sameRow(m, n)) continue;
			const was = from - n.th;
			if (was * (m.th - n.th) < 0) m.th = n.th + sign(was) * span(m, n);
		}
		for (let pass = 0; pass < mons.length; pass++) {
			const hit = mons.find((n) => n !== m && sameRow(m, n) && abs(m.th - n.th) < span(m, n) - 1e-4);
			if (!hit) return;
			const side = from === hit.th ? sign(m.th - hit.th) || 1 : sign(from - hit.th) || 1;
			m.th = hit.th + side * span(m, hit);
		}
	}

	// Controls: on wide screens the whole monitor is the handle (its frame for keys); on
	// narrow ones the big label.
	function setMode() {
		for (const m of mons) {
			const small = S.compact && m !== S.focus;
			m.bar.tabIndex = S.compact ? -1 : 0;
			// The frame names the monitor (its title, name and size); the hint says how to move it.
			if (S.compact) {
				m.bar.removeAttribute('role');
				m.bar.removeAttribute('aria-describedby');
			} else {
				m.bar.setAttribute('role', 'button');
				m.bar.setAttribute('aria-describedby', 'scene-hint');
			}
			m.body.inert = small;
			m.face.tabIndex = small ? 0 : -1;
			m.el.classList.toggle('is-focus', m === S.focus);
			m.el.classList.toggle('is-dim', !!S.focus && m !== S.focus);
		}
		back.hidden = !S.focus;
		scene.classList.toggle('is-compact', S.compact);
		scene.classList.toggle('has-focus', !!S.focus);
	}

	function layout(/** @type {boolean} */ reset) {
		const SW = scene.clientWidth;
		S.compact = SW < 820;
		if (!S.compact) S.focus = null;
		setMode();
		/** Gives every monitor a width, then reads their sizes (all writes, then all reads:
		 * one layout instead of one per monitor); returns the tallest of the three in front. */
		const size = (/** @type {number} */ w) => {
			for (const m of mons) {
				m.el.classList.remove('just-stuck');
				css(m.el, '--w', `${w}px`);
			}
			for (const m of mons) {
				m.w = m.el.offsetWidth;
				m.h = m.el.offsetHeight;
			}
			return max(...mons.filter(main).map((m) => m.h));
		};
		let W = S.compact ? SW - 32 : 440;
		let maxH = size(W);
		const vh = max(visibleH(), S.compact ? 560 : 420);
		// The words above the monitors, when the window is tall enough for both; a short
		// wide window puts the words at the left and the monitors to their right instead
		// of shrinking them to stamps.
		scene.classList.remove('is-side');
		scene.style.removeProperty('--side');
		let top = panel.offsetTop + panel.offsetHeight + (S.compact ? 16 : 28);
		let area = SW;
		let left = 0;
		if (!S.compact && maxH * (min((SW - 96) / 3.25, 450) / W) > (vh - foot.offsetHeight - 24 - top) * 1.2) {
			scene.classList.add('is-side');
			left = panel.offsetLeft + panel.offsetWidth;
			css(scene, '--side', `${left + 16}px`);
			area = SW - left;
			top = 16;
		}
		S.P = S.compact ? SW * 1.15 : max(area * 1.1, 700);
		/** The scale at which the three in front take the width there is, to the outer edge
		 * of the outer two as drawn (turned to face the viewer, they come out wider than a
		 * third of it). */
		const fit = (/** @type {number} */ w) => {
			const want = area / 2 - (left || S.compact ? 14 : 32);
			const edge = (/** @type {number} */ s) => {
				const R = S.P / s;
				const th = 3 * atan(w / 2 / R) + atan(SPACING / S.P);
				return (S.P * (R * sin(th) + (w / 2) * cos(th))) / (R * cos(th) - (w / 2) * sin(th));
			};
			// the edge grows with the scale (and runs off past a half turn): halve the way
			let lo = 0.05;
			let hi = 450 / w;
			for (let i = 0; i < 24; i++) {
				const mid = (lo + hi) / 2;
				const e = edge(mid);
				if (e > 0 && e <= want) lo = mid;
				else hi = mid;
			}
			return lo;
		};
		const fh = foot.offsetHeight + (S.compact ? 22 : 24);
		const MIN = 0.62;
		S.s = fit(W);
		if (!S.compact) {
			// Their buttons stay big enough to press: a monitor that would be drawn smaller
			// than that is laid out narrower instead (its words wrap, they do not shrink).
			if (S.s < MIN) {
				W = max(300, (W * S.s) / MIN);
				maxH = size(W);
				S.s = fit(W);
			}
		}
		let H = vh;
		// still short: smaller monitors rather than ones cut by the bottom of the screen
		// (never below the size for pressing: then the scene is taller than the window)
		if (maxH * S.s > H - fh - top) S.s = max((H - fh - top) / maxH, S.s * 0.6, S.compact ? 0 : min(S.s, MIN));
		H = max(H, top + maxH * S.s + fh);
		if (left) H = max(H, panel.offsetTop + panel.offsetHeight + 16);
		// a phone keeps only a band of sky above the small monitors, so the page goes on;
		// a very tall window keeps the sky to a sensible band
		else H = min(H, top + maxH * S.s + fh + (S.compact ? 150 : 280));
		const f = S.focus;
		if (f) H = max(H, top + f.h * ((SW - 20) / W) + fh);
		S.oy = H - fh;
		S.cx = left + area / 2;
		S.R = S.P / S.s;
		if (f) f.rf = S.P / ((SW - 20) / W);
		css(scene, '--cx', `${S.cx.toFixed(1)}px`);
		css(scene, '--scene-h', `${round(H)}px`);
		css(scene, '--oy', `${S.oy.toFixed(1)}px`);
		css(scene, '--oy-pct', `${((S.oy / H) * 100).toFixed(1)}%`);
		css(scene, '--p', `${S.P}px`);
		css(world, '--p', `${S.P}px`);
		for (const m of mons) m.a = atan(m.w / 2 / S.R) * DEG;
		if (reset) {
			const mid = mons.find((m) => m.slot === 0);
			if (mid) {
				mid.th = 0;
				mid.y = 0;
				for (const dir of [1, -1]) {
					let prev = mid;
					for (const m of mons.filter((x) => sign(x.slot) === dir).sort((a, b) => abs(a.slot) - abs(b.slot))) {
						// a wider gap before the side monitors, so they read as "more around you"
						m.th = prev.th + dir * (span(prev, m) + px(SPACING) + (main(m) ? 0 : 1.5));
						m.y = 0;
						prev = m;
					}
				}
			}
			setYaw(0);
		} else {
			// sizes changed (a wider window, a taller monitor): keep the gaps
			for (const m of [...mons].sort((a, b) => abs(a.th) - abs(b.th))) resolve(m, m.th);
		}
		mons.forEach(apply);
		redraw();
	}

	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		scene.classList.add('is-flat');
		return;
	}
	layout(true);

	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let rT;
	let lastW = scene.clientWidth;
	addEventListener('resize', () => {
		clearTimeout(rT);
		rT = setTimeout(() => {
			const w = scene.clientWidth;
			layout(w !== lastW);
			lastW = w;
		}, 120);
	});
	// A monitor changes height when its content does (another system's commands, a
	// picture loaded): lay out again then. The observer's first call is skipped.
	const heights = new Map(mons.map((m) => [m.el, m.el.offsetHeight]));
	const ro = new ResizeObserver(() => {
		const changed = mons.some((m) => heights.get(m.el) !== m.el.offsetHeight);
		if (!changed) return;
		for (const m of mons) heights.set(m.el, m.el.offsetHeight);
		layout(false);
	});
	for (const m of mons) ro.observe(m.el);
	// The hands: when the browser is idle, or at once on a pointer over the scene, a touch
	// or keyboard focus. A press or a key that came first is given again once they are there.
	/** @type {Api} */
	const api = { scene, world, live, back, mons, S, DEG, apply, setYaw, layout, resolve, span, say, redraw };
	/** @type {Promise<void> | undefined} */
	let hands;
	/** @type {PointerEvent | undefined} */
	let first;
	/** @type {KeyboardEvent | undefined} */
	let key;
	const loadHands = () =>
		(hands ??= import(/* @vite-ignore */ scene.dataset.hands ?? '').then((mod) => {
			mod.init(api);
			const e = first;
			if (e?.target) e.target.dispatchEvent(new PointerEvent('pointerdown', e));
			if (key?.target) key.target.dispatchEvent(new KeyboardEvent('keydown', key));
			const a = document.activeElement;
			if (a && world.contains(a)) a.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
		}));
	scene.addEventListener('pointerover', loadHands, { once: true });
	scene.addEventListener('focusin', loadHands, { once: true });
	scene.addEventListener('keydown', (e) => {
		// only the keys the hands answer: Tab and the rest go on as usual
		if (hands || !/^(Enter| |Escape|Arrow\w+)$/.test(e.key)) return void loadHands();
		key = e;
		e.preventDefault();
		loadHands();
	});
	scene.addEventListener(
		'pointerdown',
		(e) => {
			if (!hands) first = e;
			loadHands();
		},
		{ once: true }
	);

	const loadSky = () =>
		import(/* @vite-ignore */ scene.dataset.sky ?? '')
			.then((mod) => (sky = mod.init(scene, S)))
			.catch(() => {});
	const idle = window.requestIdleCallback ?? ((/** @type {() => void} */ f) => setTimeout(f, 200));
	const whenIdle = () => idle(() => (loadHands(), loadSky()));
	if (document.readyState === 'complete') whenIdle();
	else addEventListener('load', whenIdle);
	document.addEventListener('prostir:theme', redraw);
	matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
})();
