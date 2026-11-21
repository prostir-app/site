// The script every page loads. Every page works without it; it adds what needs a script,
// found by data-* attributes in the HTML:
//   [data-theme-toggle]     theme: as in the system, light, dark
//   [data-palette-choice]   palette in the footer
//   [data-os-tabs]          system tabs; the choice is kept between pages, #fedora opens it
//   [data-os-chip]          the system chips of the hero's install monitor (same choice)
//   [data-copy]             Copy on a code block, with a visible result either way
//   [data-video]            a video that loads only when asked
//   [data-open-map]         the site map dialog
//   [data-open-search]      search (search.js and its index load when it opens), also /
//   [data-toc]              "On this page" follows the reading position
//   [data-side]             the docs tree folds behind a button on narrow screens
//   [data-comparison]       #immersed marks that program's column
// Nothing is loaded from other sites. localStorage keeps only what the visitor chose.
(() => {
	const doc = document.documentElement;
	/** @param {string} sel @param {ParentNode} [root] */
	const all = (sel, root = document) => /** @type {HTMLElement[]} */ ([...root.querySelectorAll(sel)]);
	const store = {
		get: (/** @type {string} */ k) => {
			try {
				return localStorage.getItem(k);
			} catch {
				return null;
			}
		},
		set: (/** @type {string} */ k, /** @type {string | null} */ v) => {
			try {
				if (v == null) localStorage.removeItem(k);
				else localStorage.setItem(k, v);
			} catch {
				/* private mode: the choice lasts for this page only */
			}
		}
	};

	// Theme: each press goes system, light, dark; the label says which is on.
	const THEMES = ['system', 'light', 'dark'];
	for (const btn of all('[data-theme-toggle]')) {
		const show = () => {
			const t = doc.dataset.theme ?? 'system';
			btn.setAttribute('aria-label', `${btn.dataset.label}: ${btn.dataset[t]}`);
		};
		show();
		btn.addEventListener('click', () => {
			const next = THEMES[(THEMES.indexOf(doc.dataset.theme ?? 'system') + 1) % 3] ?? 'system';
			if (next === 'system') delete doc.dataset.theme;
			else doc.dataset.theme = next;
			store.set('prostir.theme', next === 'system' ? null : next);
			show();
			document.dispatchEvent(new CustomEvent('prostir:theme'));
		});
	}

	// Palette.
	for (const input of /** @type {HTMLInputElement[]} */ (all('[data-palette-choice] input'))) {
		input.checked = input.value === (doc.dataset.palette ?? 'ink');
		input.addEventListener('change', () => {
			if (input.value === 'ink') delete doc.dataset.palette;
			else doc.dataset.palette = input.value;
			store.set('prostir.palette', input.value === 'ink' ? null : input.value);
			document.dispatchEvent(new CustomEvent('prostir:theme'));
		});
	}

	// System tabs and chips: one choice, kept between pages.
	const OS_KEY = 'prostir.os';
	const groups = all('[data-os-tabs]');
	const chips = all('[data-os-chip]');
	/** @param {HTMLElement} g */
	const pairs = (g) => all('[role=tab]', g).map((tab) => ({ tab, panel: document.getElementById(tab.getAttribute('aria-controls') ?? '') }));
	/** @param {string | null} os @param {boolean} remember */
	const pick = (os, remember) => {
		/** @type {[HTMLElement, HTMLElement][]} the chosen tab of each row */
		const chosenTabs = [];
		for (const g of groups) {
			const list = pairs(g);
			const has = (/** @type {string | null | undefined} */ x) => list.some((p) => p.panel?.dataset.os === x);
			const chosen = has(os) ? os : has(g.dataset.initial) ? g.dataset.initial : list[0]?.panel?.dataset.os;
			for (const { tab, panel } of list) {
				const on = panel?.dataset.os === chosen;
				if (panel) panel.hidden = !on;
				tab.setAttribute('aria-selected', String(on));
				tab.tabIndex = on ? 0 : -1;
				if (on && tab.parentElement) chosenTabs.push([tab, tab.parentElement]);
			}
		}
		// Scroll each row (not the page) so its chosen tab is in sight: once the frame is
		// drawn, all the measuring first, then all the scrolling (one layout, not one per tab).
		requestAnimationFrame(() => {
			const moves = chosenTabs.map(([tab, row]) => {
				const t = tab.getBoundingClientRect();
				const r = row.getBoundingClientRect();
				return /** @type {const} */ ([row, t.left < r.left ? t.left - r.left - 24 : t.right > r.right ? t.right - r.right + 24 : 0]);
			});
			for (const [row, by] of moves) if (by) row.scrollLeft += by;
		});
		if (os && chips.some((c) => c.dataset.osChip === os)) {
			for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.osChip === os));
			for (const code of all('code[data-variants]')) {
				const t = code.closest('[data-code]')?.querySelector(`template[data-variant="${os}"]`);
				if (t) code.innerHTML = t.innerHTML;
			}
		}
		if (remember && os) store.set(OS_KEY, os);
	};
	for (const g of groups) {
		const list = /** @type {HTMLElement | null} */ (g.querySelector('[role=tablist]'));
		const items = pairs(g);
		if (!list || items.some((p) => !p.panel)) continue;
		const back = document.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
		items.forEach(({ tab, panel }, i) => {
			panel?.setAttribute('role', 'tabpanel');
			panel?.setAttribute('aria-labelledby', tab.id);
			tab.addEventListener('click', () => pick(panel?.dataset.os ?? null, true));
			tab.addEventListener('keydown', (e) => {
				const last = items.length - 1;
				const to = e.key === 'Home' ? 0 : e.key === 'End' ? last : e.key === back ? i - 1 : /^Arrow(Left|Right)$/.test(e.key) ? i + 1 : -2;
				if (to === -2) return;
				e.preventDefault();
				const next = items[(to + items.length) % items.length];
				pick(next?.panel?.dataset.os ?? null, true);
				next?.tab.focus();
			});
		});
		list.hidden = false;
		g.dataset.ready = '';
	}
	for (const c of chips) c.addEventListener('click', () => pick(c.dataset.osChip ?? null, true));
	const hashOs = location.hash.slice(1);
	if (groups.length || chips.length) pick(hashOs || store.get(OS_KEY), false);
	// A link to /install/#fedora lands on the tabs once the panel is shown.
	if (hashOs && groups.some((g) => g.querySelector(`[data-os="${CSS.escape(hashOs)}"]`))) {
		document.getElementById(hashOs)?.closest('[data-os-tabs]')?.scrollIntoView();
	}

	// Copy, with a visible result either way.
	for (const b of all('[data-copy]')) {
		const label = b.querySelector('span');
		const text = label?.textContent ?? '';
		/** @type {ReturnType<typeof setTimeout> | undefined} */
		let timer;
		b.addEventListener('click', async () => {
			const block = b.closest('[data-code]');
			const code = block?.querySelector('code');
			const status = block?.querySelector('[role=status]');
			if (!code || !label) return;
			let ok = false;
			try {
				await navigator.clipboard.writeText(code.textContent ?? '');
				ok = true;
			} catch {
				/* no clipboard access */
			}
			label.textContent = ok ? (b.dataset.copied ?? text) : text;
			// The status line is read out; it shows only when copying failed.
			if (status) {
				status.textContent = (ok ? b.dataset.copied : b.dataset.failed) ?? '';
				status.classList.toggle('done', ok);
			}
			clearTimeout(timer);
			timer = setTimeout(() => (label.textContent = text), 2000);
		});
	}

	// Video: load the file only when asked.
	for (const box of all('[data-video]')) {
		const btn = /** @type {HTMLButtonElement | null} */ (box.querySelector('button[data-src]'));
		const state = /** @type {HTMLElement | null} */ (box.querySelector('[role=status]'));
		btn?.addEventListener('click', () => {
			if (!state) return;
			const v = document.createElement('video');
			v.controls = true;
			v.muted = true;
			v.playsInline = true;
			v.preload = 'auto';
			v.src = btn.dataset.src ?? '';
			v.setAttribute('aria-label', btn.textContent?.trim() ?? '');
			state.textContent = state.dataset.loading ?? '';
			v.addEventListener('canplay', () => (state.textContent = ''), { once: true });
			v.addEventListener('error', () => {
				state.textContent = `${state.dataset.error} `;
				const a = document.createElement('a');
				a.href = v.src;
				a.textContent = state.dataset.errorLink ?? '';
				state.append(a);
			});
			btn.replaceWith(v);
			v.play().catch(() => {});
			v.focus();
		});
	}

	// Dialogs: the site map and search close on Escape (native), Close, or a press outside.
	for (const dlg of /** @type {HTMLDialogElement[]} */ (all('dialog'))) {
		dlg.addEventListener('click', (e) => {
			const t = /** @type {HTMLElement} */ (e.target);
			if (t === dlg || t.closest('[data-close]')) dlg.close();
		});
	}
	const map = /** @type {HTMLDialogElement | null} */ (document.getElementById('pagemap'));
	for (const b of all('[data-open-map]'))
		b.addEventListener('click', (e) => {
			// a link to the sections in the footer without the script; the site map with it
			e.preventDefault();
			map?.showModal();
		});
	map?.addEventListener('click', (e) => {
		if (/** @type {HTMLElement} */ (e.target).closest('a')) map.close();
	});

	// Search: its script (search.js) and the index load only when search opens: the header
	// button or the / key.
	const dlg = /** @type {HTMLDialogElement | null} */ (document.getElementById('search'));
	if (dlg?.dataset.script) {
		const src = dlg.dataset.script;
		/** @type {Promise<void> | null} */
		let ready = null;
		const open = () => {
			if (!dlg.open) dlg.showModal();
			/** @type {HTMLElement | null} */ (dlg.querySelector('input'))?.focus();
			ready ??= import(/* @vite-ignore */ src).then((mod) => mod.init(dlg));
			ready.catch(() => {
				ready = null;
				const state = /** @type {HTMLElement | null} */ (dlg.querySelector('[role=status]'));
				if (state) state.textContent = state.dataset.error ?? '';
			});
		};
		for (const b of all('[data-open-search]')) b.addEventListener('click', open);
		addEventListener('keydown', (e) => {
			const tag = document.activeElement?.tagName ?? '';
			if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea|select/i.test(tag) && !document.querySelector('dialog[open]')) {
				e.preventDefault();
				open();
			}
		});
	}

	// "On this page" marks the section being read: the last one whose top has passed a line
	// a quarter down the screen.
	const tocLinks = /** @type {HTMLAnchorElement[]} */ (all('[data-toc] a'));
	if (tocLinks.length) {
		const secs = tocLinks.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
		let tick = false;
		const mark = () => {
			tick = false;
			const line = innerHeight * 0.25;
			let cur = secs[0];
			for (const s of secs) if (s && s.getBoundingClientRect().top <= line) cur = s;
			for (const a of tocLinks) {
				if (cur && a.hash === `#${cur.id}`) a.setAttribute('aria-current', 'true');
				else a.removeAttribute('aria-current');
			}
		};
		addEventListener('scroll', () => {
			if (!tick) {
				tick = true;
				requestAnimationFrame(mark);
			}
		}, { passive: true });
		mark();
	}
	// The folded twin closes after a jump.
	for (const a of all('details a[href^="#"]')) a.addEventListener('click', () => a.closest('details')?.removeAttribute('open'));

	// The docs tree folds behind a button on narrow screens.
	for (const side of all('[data-side]')) {
		const btn = side.querySelector('button');
		btn?.addEventListener('click', () => {
			const open = !side.classList.contains('is-open');
			side.classList.toggle('is-open', open);
			btn.setAttribute('aria-expanded', String(open));
		});
	}

	// Comparison: #immersed marks that program's column.
	const markColumn = () => {
		for (const c of all('[data-comparison] .is-target')) c.classList.remove('is-target');
		const id = decodeURIComponent(location.hash.slice(1));
		if (!id) return;
		const cells = all(`[data-comparison] [data-col="${CSS.escape(id)}"]`);
		for (const c of cells) c.classList.add('is-target');
	};
	if (document.querySelector('[data-comparison]')) {
		addEventListener('hashchange', markColumn);
		markColumn();
	}
})();
