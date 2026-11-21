// What the hands do in the hero scene (scene.js lays it out and loads this when the
// browser is idle, or at the first sign of a visitor: a pointer over the scene, a touch,
// keyboard focus). A monitor moves by any part that is not one of its controls, or by its
// frame with the keys (Enter picks it up); it stops at the edge of the one in its way, and
// one let go near a neighbour sticks to it (the magnet). Dragging empty space looks
// around; the buttons on the floor turn the view or reset it. On a phone a tap on a
// monitor's big label brings it close, Back or Escape puts it back.

/** Parts of a monitor that are its own controls: pressing them never drags it. */
const CONTROLS = 'a, button, input, select, textarea, label, video, pre, [role="tab"], [data-face]';
const { abs, max, min } = Math;

/** @typedef {import('./scene-types').Mon} Mon */

/** @param {import('./scene-types').Api} api */
export function init(api) {
	const { scene, world, live, back, mons, S, DEG, apply, setYaw, layout, resolve, span, say, redraw } = api;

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
			if (n === m || abs(m.y - n.y) > min(m.h, n.h) * 0.5) continue;
			const d = m.th - n.th;
			const gap = abs(d) - span(m, n);
			if (gap < SNAP && gap > -1e-3 && (!best || gap < best.gap)) {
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
			if (abs(m.y - c.n.y) < SNAP_Y) m.y = c.n.y;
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
			if (!st.moved && abs(dx) + abs(dy) < 6) return;
			if (!st.moved) {
				st.moved = true;
				m.el.setPointerCapture(e.pointerId);
				m.el.classList.remove('just-stuck');
				m.el.classList.add('is-drag');
			}
			const from = m.th;
			m.th = max(-120, min(120, st.th + (dx / S.P) * DEG));
			m.y = S.compact ? 0 : max(-160, min(0, st.yy + dy / S.s));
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
			m.y = max(-160, min(0, m.y + k[1]));
			resolve(m, from);
			apply(m);
			settle(m);
			if (abs(m.th - S.yaw) > 25) setYaw(m.th);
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
	back.addEventListener('click', unfocus);
	scene.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && S.focus) unfocus();
	});
	scene.querySelector('[data-reset]')?.addEventListener('click', () => {
		S.focus = null;
		layout(true);
	});
	// Keyboard focus inside a monitor at the side turns the view to it (a press with the
	// mouse, which focuses the frame too, does not).
	world.addEventListener('focusin', (e) => {
		const t = /** @type {HTMLElement} */ (e.target);
		if (!t.matches(':focus-visible')) return;
		const m = mons.find((x) => x.el.contains(t));
		if (m && abs(m.th - S.yaw) > 20) setYaw(m.th);
		scene.scrollLeft = 0;
	});
}
