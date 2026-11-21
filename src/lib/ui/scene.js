// The hero scene of the home page (HeroScene, Monitor). The three main monitors are
// placed to fill the first screen between the words above and the floor below; two more
// wait at the sides. Monitors move by their frame (pointer or arrow keys) and stick to a
// neighbour edge to edge, as the magnet does in Prostir; dragging empty space looks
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
	/** @type {{ yaw: number, P: number, R: number, s: number, oy: number, compact: boolean, focus: Mon | null, mons: Mon[] }} Shared with sky.js. */
	const S = { yaw: 0, P: 1000, R: 1100, s: 0.9, oy: 500, compact: false, focus: null, mons };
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

	// Controls: on wide screens the frame bar is the handle; on narrow ones the big label.
	function setMode() {
		for (const m of mons) {
			const small = S.compact && m !== S.focus;
			m.bar.tabIndex = S.compact ? -1 : 0;
			// The frame is the handle: named by what it shows (the monitor's name and size),
			// with the hint saying how to move it.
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
		const W = S.compact ? SW - 32 : 440;
		// All writes, then all reads: one layout instead of one per monitor.
		for (const m of mons) m.el.style.setProperty('--w', `${W}px`);
		for (const m of mons) {
			m.w = m.el.offsetWidth;
			m.h = m.el.offsetHeight;
		}
		const top = panel.offsetTop + panel.offsetHeight + (S.compact ? 16 : 32);
		const fh = foot.offsetHeight + (S.compact ? 22 : 30);
		// the projected width of a main monitor: three side by side across the scene
		const Wp = S.compact ? (SW - 22) / 3.12 : Math.min((SW - 64) / 3.15, 450);
		S.s = Wp / W;
		let H = Math.max(visibleH(), S.compact ? 560 : 600);
		const maxH = Math.max(...mons.filter(main).map((m) => m.h));
		// shrink a little if the tallest main monitor would not fit; grow the scene if still short
		if (maxH * S.s > H - fh - top) S.s = Math.max((H - fh - top) / maxH, S.s * 0.62);
		H = Math.max(H, top + maxH * S.s + fh);
		// a phone keeps only a band of sky above the small monitors, so the page goes on;
		// a very tall window keeps the sky to a sensible band
		H = Math.min(H, top + maxH * S.s + fh + (S.compact ? 150 : 280));
		const f = S.focus;
		if (f) H = Math.max(H, top + f.h * ((SW - 20) / W) + fh);
		S.oy = H - fh;
		S.P = S.compact ? SW * 1.15 : SW;
		S.R = S.P / S.s;
		if (f) f.rf = S.P / ((SW - 20) / W);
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
						// a small gap before the side monitors, so they read as "more around you"
						const gap = main(m) ? 0 : 1.5;
						m.th = prev.th + dir * (prev.a + m.a + gap);
						m.y = 0;
						prev = m;
					}
				}
			}
			setYaw(0);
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

	// The magnet: a monitor let go near a neighbour sticks to its edge.
	const SNAP = 3.5;
	const SNAP_Y = 28;
	/** @param {Mon} m */
	function candidate(m) {
		/** @type {{ n: Mon, gap: number, side: number, th: number } | null} */
		let best = null;
		for (const n of mons) {
			if (n === m || Math.abs(m.y - n.y) > Math.min(m.h, n.h) * 0.5) continue;
			const touch = m.a + n.a;
			const d = m.th - n.th;
			const gap = Math.abs(d) - touch;
			if (gap < SNAP && gap > -touch * 0.6 && (!best || Math.abs(gap) < Math.abs(best.gap))) {
				best = { n, gap, side: d < 0 ? -1 : 1, th: n.th + (d < 0 ? -touch : touch) };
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
			m.th = c.th;
			if (Math.abs(m.y - c.n.y) < SNAP_Y) m.y = c.n.y;
			apply(m);
			m.el.classList.remove('just-stuck');
			void m.el.offsetWidth;
			m.el.classList.add('just-stuck');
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
		// Drag: by the frame bar on wide screens, by the big label on narrow ones.
		const drag = (/** @type {HTMLElement} */ handle) => {
			/** @type {{ x: number, y: number, th: number, yy: number, moved: boolean } | null} */
			let st = null;
			handle.addEventListener('pointerdown', (e) => {
				if (e.button !== 0) return;
				if (handle === m.bar && S.compact) return;
				if (handle === m.face && (!S.compact || S.focus === m)) return;
				e.stopPropagation();
				handle.setPointerCapture(e.pointerId);
				st = { x: e.clientX, y: e.clientY, th: m.th, yy: m.y, moved: false };
			});
			handle.addEventListener('pointermove', (e) => {
				if (!st) return;
				const dx = e.clientX - st.x;
				const dy = e.clientY - st.y;
				if (!st.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
				if (!st.moved) {
					st.moved = true;
					m.el.classList.add('is-drag');
				}
				m.th = Math.max(-120, Math.min(120, st.th + (dx / S.P) * DEG));
				m.y = S.compact ? 0 : Math.max(-120, Math.min(120, st.yy + dy / S.s));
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
			handle.addEventListener('pointerup', end);
			handle.addEventListener('pointercancel', end);
		};
		drag(m.bar);
		drag(m.face);
		m.face.addEventListener('click', () => {
			if (!m.dragged) focusMon(m);
		});
		m.bar.addEventListener('keydown', (e) => {
			if (S.compact) return;
			const step = e.shiftKey ? 6 : 2;
			const k = /** @type {Record<string, [number, number]>} */ ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] })[e.key];
			if (!k) return;
			e.preventDefault();
			m.th += k[0];
			m.y = Math.max(-120, Math.min(120, m.y + k[1]));
			apply(m);
			settle(m);
			if (Math.abs(m.th - S.yaw) > 25) setYaw(m.th);
		});
		m.face.addEventListener('keydown', (e) => {
			const k = /** @type {Record<string, number>} */ ({ ArrowLeft: -2, ArrowRight: 2 })[e.key];
			if (!k) return;
			e.preventDefault();
			m.th += k;
			apply(m);
			settle(m);
		});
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
	// The front monitor changes height when its system changes: lay out again then (the
	// observer's first call, at once, is the size just laid out, so it is skipped).
	const front = mons.find((m) => m.slot === 0);
	let lastH = front?.el.offsetHeight ?? 0;
	if (front) {
		new ResizeObserver(() => {
			const h = front.el.offsetHeight;
			if (h !== lastH) {
				lastH = h;
				layout(false);
			}
		}).observe(front.el);
	}
	// Keyboard focus inside a monitor at the side turns the view to it.
	world.addEventListener('focusin', (e) => {
		const m = mons.find((x) => x.el.contains(/** @type {Node} */ (e.target)));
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
