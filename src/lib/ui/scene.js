// The hero scene of the home page (HeroScene, Monitor). The three main monitors are
// placed on an arc to fill the first screen between the words above and the floor below;
// two more wait at the sides. As in Prostir, monitors never overlap: a thin gap always
// separates neighbours, a monitor dragged into another stops at its edge, and one let go
// near a neighbour sticks to it (the magnet). A monitor moves by any part of it that is
// not a control (pointer), or by its frame with the arrow keys; dragging empty space looks
// around. Narrow screens get small monitors with big labels: a tap brings one close
// (others dim, as Focus does in the app), a sideways drag moves it. With reduced motion
// the scene stays a flat grid. The sky (sky.js, WebGL) loads when the browser is idle.
(() => {
	const scene = /** @type {HTMLElement | null} */ (document.querySelector('[data-scene]'));
	if (!scene) return;
	const q = (/** @type {string} */ s) => /** @type {HTMLElement} */ (scene.querySelector(s));
	const world = q('[data-world]');
	const panel = q('[data-panel]');
	const foot = q('[data-foot]');
	const live = q('[data-live]');
	const backBtn = /** @type {HTMLButtonElement} */ (q('[data-back]'));
	const DEG = 180 / Math.PI;
	/** The gap between neighbours, degrees: they never touch, so they never cut into each other. */
	const GAP = 1.2;
	/** Parts of a monitor that are its own controls: pressing them never drags it. */
	const CONTROLS = 'a, button, input, select, textarea, label, video, pre, [role="tab"], [data-face]';

	/** @typedef {{ el: HTMLElement, slot: number, bar: HTMLElement, face: HTMLElement, body: HTMLElement, th: number, y: number, a: number, w: number, h: number, rf: number, dragged: boolean }} Mon */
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
	const main = (/** @type {Mon} */ m) => Math.abs(m.slot) <= 1;
	/** @type {{ yaw: number, P: number, R: number, s: number, oy: number, cx: number, compact: boolean, focus: Mon | null, mons: Mon[] }} Shared with sky.js. */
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

	const apply = (/** @type {Mon} */ m) => {
		m.el.style.setProperty('--th', `${(-m.th).toFixed(2)}deg`);
		m.el.style.setProperty('--y', `${m.y.toFixed(1)}px`);
		m.el.style.setProperty('--r', `${(m === S.focus ? m.rf : S.R).toFixed(1)}px`);
	};
	const setYaw = (/** @type {number} */ y) => {
		S.yaw = Math.max(-110, Math.min(110, y));
		world.style.setProperty('--yaw', `${S.yaw.toFixed(2)}deg`);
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
	/** The smallest distance between the centres of two neighbours. */
	const span = (/** @type {Mon} */ m, /** @type {Mon} */ n) => m.a + n.a + GAP;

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
			if (was * (m.th - n.th) < 0) m.th = n.th + Math.sign(was) * span(m, n);
		}
		for (let pass = 0; pass < mons.length; pass++) {
			const hit = mons.find((n) => n !== m && sameRow(m, n) && Math.abs(m.th - n.th) < span(m, n) - 0.01);
			if (!hit) return;
			const side = from === hit.th ? Math.sign(m.th - hit.th) || 1 : Math.sign(from - hit.th) || 1;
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
		backBtn.hidden = !S.focus;
		scene?.classList.toggle('is-compact', S.compact);
		scene?.classList.toggle('has-focus', !!S.focus);
	}

	function layout(/** @type {boolean} */ reset) {
		const SW = scene?.clientWidth ?? innerWidth;
		S.compact = SW < 820;
		if (!S.compact) S.focus = null;
		setMode();
		/** Gives every monitor a width, then reads their sizes (all writes, then all reads:
		 * one layout instead of one per monitor); returns the tallest of the three in front. */
		const size = (/** @type {number} */ w) => {
			for (const m of mons) {
				m.el.classList.remove('just-stuck');
				m.el.style.setProperty('--w', `${w}px`);
			}
			for (const m of mons) {
				m.w = m.el.offsetWidth;
				m.h = m.el.offsetHeight;
			}
			return Math.max(...mons.filter(main).map((m) => m.h));
		};
		let W = S.compact ? SW - 32 : 440;
		let maxH = size(W);
		const vh = Math.max(visibleH(), S.compact ? 560 : 420);
		// The words above the monitors, when the window is tall enough for both; a short
		// wide window puts the words at the left and the monitors to their right instead
		// of shrinking them to stamps.
		scene?.classList.remove('is-side');
		scene?.style.removeProperty('--side');
		let top = panel.offsetTop + panel.offsetHeight + (S.compact ? 16 : 28);
		let area = SW;
		let left = 0;
		if (!S.compact && maxH * (Math.min((SW - 96) / 3.25, 450) / W) > (vh - foot.offsetHeight - 24 - top) * 1.2) {
			scene?.classList.add('is-side');
			left = panel.offsetLeft + panel.offsetWidth;
			scene?.style.setProperty('--side', `${left + 16}px`);
			area = SW - left;
			top = 16;
		}
		S.P = S.compact ? SW * 1.15 : Math.max(area * 1.1, 700);
		/** The scale at which the three in front take the width there is, to the outer edge
		 * of the outer two as drawn (turned to face the viewer, they come out wider than a
		 * third of it). */
		const fit = (/** @type {number} */ w) => {
			const want = area / 2 - (left || S.compact ? 14 : 32);
			const edge = (/** @type {number} */ s) => {
				const R = S.P / s;
				const th = 3 * Math.atan(w / 2 / R) + GAP / DEG;
				return (S.P * (R * Math.sin(th) + (w / 2) * Math.cos(th))) / (R * Math.cos(th) - (w / 2) * Math.sin(th));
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
				W = Math.max(300, (W * S.s) / MIN);
				maxH = size(W);
				S.s = fit(W);
			}
		}
		let H = vh;
		// still short: smaller monitors rather than ones cut by the bottom of the screen
		// (never below the size for pressing: then the scene is taller than the window)
		if (maxH * S.s > H - fh - top) S.s = Math.max((H - fh - top) / maxH, S.s * 0.6, S.compact ? 0 : Math.min(S.s, MIN));
		H = Math.max(H, top + maxH * S.s + fh);
		if (left) H = Math.max(H, panel.offsetTop + panel.offsetHeight + 16);
		// a phone keeps only a band of sky above the small monitors, so the page goes on;
		// a very tall window keeps the sky to a sensible band
		else H = Math.min(H, top + maxH * S.s + fh + (S.compact ? 150 : 280));
		const f = S.focus;
		if (f) H = Math.max(H, top + f.h * ((SW - 20) / W) + fh);
		S.oy = H - fh;
		S.cx = left + area / 2;
		S.R = S.P / S.s;
		if (f) f.rf = S.P / ((SW - 20) / W);
		scene?.style.setProperty('--cx', `${S.cx.toFixed(1)}px`);
		scene?.style.setProperty('--scene-h', `${Math.round(H)}px`);
		scene?.style.setProperty('--oy', `${S.oy.toFixed(1)}px`);
		scene?.style.setProperty('--oy-pct', `${((S.oy / H) * 100).toFixed(1)}%`);
		scene?.style.setProperty('--p', `${S.P}px`);
		world.style.setProperty('--p', `${S.P}px`);
		for (const m of mons) m.a = Math.atan(m.w / 2 / S.R) * DEG;
		if (reset) {
			const mid = mons.find((m) => m.slot === 0);
			if (mid) {
				mid.th = 0;
				mid.y = 0;
				for (const dir of [1, -1]) {
					let prev = mid;
					for (const m of mons.filter((x) => Math.sign(x.slot) === dir).sort((a, b) => Math.abs(a.slot) - Math.abs(b.slot))) {
						// a wider gap before the side monitors, so they read as "more around you"
						m.th = prev.th + dir * (span(prev, m) + (main(m) ? 0 : 1.5));
						m.y = 0;
						prev = m;
					}
				}
			}
			setYaw(0);
		} else {
			// sizes changed (a wider window, a taller monitor): keep the gaps
			for (const m of [...mons].sort((a, b) => Math.abs(a.th) - Math.abs(b.th))) resolve(m, m.th);
		}
		mons.forEach(apply);
		redraw();
	}

	function focusMon(/** @type {Mon} */ m) {
		if (!S.compact) return;
		S.focus = m;
		setYaw(m.th);
		layout(false);
		/** @type {HTMLElement | null} */ (m.body.querySelector('a, button, [tabindex="0"]'))?.focus({ preventScroll: true });
	}
	function unfocus() {
		const m = S.focus;
		if (!m) return;
		S.focus = null;
		layout(false);
		m.face.focus({ preventScroll: true });
	}

	// The magnet: a monitor let go near a neighbour sticks to its edge (with the gap).
	const SNAP = 3.5;
	const SNAP_Y = 28;
	/** @param {Mon} m */
	function candidate(m) {
		/** @type {{ n: Mon, gap: number, side: number, th: number } | null} */
		let best = null;
		for (const n of mons) {
			if (n === m || Math.abs(m.y - n.y) > Math.min(m.h, n.h) * 0.5) continue;
			const d = m.th - n.th;
			const gap = Math.abs(d) - span(m, n);
			if (gap < SNAP && gap > -0.01 && (!best || gap < best.gap)) {
				best = { n, gap, side: d < 0 ? -1 : 1, th: n.th + (d < 0 ? -1 : 1) * span(m, n) };
			}
		}
		return best;
	}
	/** @param {Mon} m @param {ReturnType<typeof candidate>} c */
	function seams(m, c) {
		for (const x of mons) x.el.classList.remove('seam-l', 'seam-r');
		if (!c) return;
		c.n.el.classList.add(c.side < 0 ? 'seam-l' : 'seam-r');
		m.el.classList.add(c.side < 0 ? 'seam-r' : 'seam-l');
	}
	function settle(/** @type {Mon} */ m) {
		const c = candidate(m);
		seams(m, null);
		if (c) {
			const th = m.th;
			m.th = c.th;
			if (Math.abs(m.y - c.n.y) < SNAP_Y) m.y = c.n.y;
			resolve(m, th);
			// the short way to the neighbour's edge is the only move that is animated: a
			// longer one (the first layout, Reset) would sweep monitors through each other
			m.el.classList.remove('just-stuck');
			void m.el.offsetWidth;
			m.el.classList.add('just-stuck');
			apply(m);
			say(live.dataset.stuck);
		} else say(live.dataset.moved);
		redraw();
	}

	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		scene.classList.add('is-flat');
		return;
	}
	layout(true);

	for (const m of mons) {
		/** @type {{ x: number, y: number, th: number, yy: number, moved: boolean, id: number } | null} */
		let st = null;
		m.el.addEventListener('pointerdown', (e) => {
			if (e.button !== 0) return;
			const target = /** @type {HTMLElement} */ (e.target);
			if (S.compact) {
				// on a phone the big label is the handle, until the monitor is brought close
				if (S.focus === m || !target.closest('[data-face]')) return;
			} else if (target.closest(CONTROLS)) return;
			e.stopPropagation();
			st = { x: e.clientX, y: e.clientY, th: m.th, yy: m.y, moved: false, id: e.pointerId };
		});
		m.el.addEventListener('pointermove', (e) => {
			if (!st || e.pointerId !== st.id) return;
			const dx = e.clientX - st.x;
			const dy = e.clientY - st.y;
			if (!st.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
			if (!st.moved) {
				st.moved = true;
				m.el.setPointerCapture(e.pointerId);
				m.el.classList.remove('just-stuck');
				m.el.classList.add('is-drag');
			}
			const from = m.th;
			m.th = Math.max(-120, Math.min(120, st.th + (dx / S.P) * DEG));
			m.y = S.compact ? 0 : Math.max(-160, Math.min(0, st.yy + dy / S.s));
			resolve(m, from);
			apply(m);
			seams(m, candidate(m));
			redraw();
		});
		const end = () => {
			if (!st) return;
			m.el.classList.remove('is-drag');
			if (st.moved) {
				settle(m);
				m.dragged = true;
				setTimeout(() => (m.dragged = false), 0);
			} else seams(m, null);
			st = null;
		};
		m.el.addEventListener('pointerup', end);
		m.el.addEventListener('pointercancel', end);
		m.face.addEventListener('click', () => {
			if (!m.dragged) focusMon(m);
		});
		const keys = (/** @type {KeyboardEvent} */ e, /** @type {boolean} */ vertical) => {
			const step = e.shiftKey ? 6 : 2;
			const k = /** @type {Record<string, [number, number]>} */ ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] })[e.key];
			if (!k || (!vertical && k[1])) return;
			e.preventDefault();
			const from = m.th;
			m.th += k[0];
			m.y = Math.max(-160, Math.min(0, m.y + k[1]));
			resolve(m, from);
			apply(m);
			settle(m);
			if (Math.abs(m.th - S.yaw) > 25) setYaw(m.th);
		};
		// The frame is a button: Enter or Space picks the monitor up (it lifts) and puts it
		// down again, where the magnet takes it; the arrow keys move it either way.
		m.bar.addEventListener('keydown', (e) => {
			if (S.compact) return;
			if (e.key === 'Enter' || e.key === ' ' || (e.key === 'Escape' && m.el.classList.contains('is-drag'))) {
				e.preventDefault();
				const up = e.key !== 'Escape' && !m.el.classList.contains('is-drag');
				m.el.classList.toggle('is-drag', up);
				if (up) say(live.dataset.picked);
				else settle(m);
				return;
			}
			keys(e, true);
		});
		m.bar.addEventListener('blur', () => m.el.classList.remove('is-drag'));
		m.face.addEventListener('keydown', (e) => keys(e, false));
	}

	// Look around: drag empty space.
	/** @type {{ x: number, yaw: number, id: number } | null} */
	let look = null;
	scene.addEventListener('pointerdown', (e) => {
		if (e.button !== 0 || /** @type {HTMLElement} */ (e.target).closest('[data-mon], [data-panel], [data-foot]')) return;
		look = { x: e.clientX, yaw: S.yaw, id: e.pointerId };
		scene.setPointerCapture(e.pointerId);
	});
	scene.addEventListener('pointermove', (e) => {
		if (look && e.pointerId === look.id) setYaw(look.yaw - ((e.clientX - look.x) / S.P) * DEG);
	});
	const lookEnd = () => (look = null);
	scene.addEventListener('pointerup', lookEnd);
	scene.addEventListener('pointercancel', lookEnd);

	for (const b of scene.querySelectorAll('[data-turn-to]')) {
		b.addEventListener('click', () => {
			if (S.focus) {
				S.focus = null;
				layout(false);
			}
			const slot = Number(/** @type {HTMLElement} */ (b).dataset.turnTo);
			const m = mons.find((x) => x.slot === slot);
			setYaw(slot === 0 || !m ? 0 : m.th);
		});
	}
	backBtn.addEventListener('click', unfocus);
	scene.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && S.focus) unfocus();
	});
	q('[data-reset]').addEventListener('click', () => {
		S.focus = null;
		layout(true);
	});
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
	// Keyboard focus inside a monitor at the side turns the view to it (a press with the
	// mouse, which focuses the frame too, does not).
	world.addEventListener('focusin', (e) => {
		const t = /** @type {HTMLElement} */ (e.target);
		if (!t.matches(':focus-visible')) return;
		const m = mons.find((x) => x.el.contains(t));
		if (m && Math.abs(m.th - S.yaw) > 20) setYaw(m.th);
		scene.scrollLeft = 0;
	});

	const skyUrl = scene.dataset.sky;
	const loadSky = () =>
		skyUrl &&
		import(/* @vite-ignore */ skyUrl)
			.then((mod) => (sky = mod.init(scene, S)))
			.catch(() => {});
	const idle = window.requestIdleCallback ?? ((/** @type {() => void} */ f) => setTimeout(f, 200));
	if (document.readyState === 'complete') idle(loadSky);
	else addEventListener('load', () => idle(loadSky));
	document.addEventListener('prostir:theme', redraw);
	matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
})();
