// The only script the pages load (budget: 5 KB gzip). Every page works without it; it
// adds what needs a script, found by data-* attributes in the HTML:
//   [data-os-tabs]        system tabs; the choice is kept between pages, #fedora opens it
//   [data-copy]           "Copy" next to a code block
//   [data-theme-choice]   theme and palette in the footer
// Nothing is loaded from the network. localStorage only keeps what the visitor chose.
(() => {
	const doc = document.documentElement;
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
	/** @param {ParentNode} root @param {string} sel */
	const all = (root, sel) => /** @type {HTMLElement[]} */ ([...root.querySelectorAll(sel)]);

	// System tabs. Without the script every system is shown under its heading.
	const OS_KEY = 'prostir.os';
	const groups = all(document, '[data-os-tabs]');
	/** Each tab with the panel it controls. @param {HTMLElement} g */
	const pairs = (g) =>
		all(g, '[role=tab]').map((tab) => ({ tab, panel: document.getElementById(tab.getAttribute('aria-controls') ?? '') }));
	/** @param {string | null} os @param {boolean} remember */
	const pick = (os, remember) => {
		for (const g of groups) {
			const list = pairs(g);
			const chosen = list.some((p) => p.panel?.dataset.os === os) ? os : list[0]?.panel?.dataset.os;
			for (const { tab, panel } of list) {
				const on = panel?.dataset.os === chosen;
				if (panel) panel.hidden = !on;
				tab.setAttribute('aria-selected', String(on));
				tab.tabIndex = on ? 0 : -1;
				// Scroll the row (not the page) so the chosen tab is in sight.
				const row = tab.parentElement;
				if (on && row) {
					const t = tab.getBoundingClientRect();
					const r = row.getBoundingClientRect();
					if (t.left < r.left) row.scrollLeft += t.left - r.left - 24;
					else if (t.right > r.right) row.scrollLeft += t.right - r.right + 24;
				}
			}
		}
		if (remember && os) store.set(OS_KEY, os);
	};
	for (const g of groups) {
		const list = /** @type {HTMLElement | null} */ (g.querySelector('[role=tablist]'));
		const items = pairs(g);
		if (!list || items.some((p) => !p.panel)) continue;
		const back = getComputedStyle(g).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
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
	if (groups.length) pick(location.hash.slice(1) || store.get(OS_KEY), false);

	// "Copy": the text of the code block, without the prompts (they are drawn by CSS).
	for (const b of all(document, '[data-copy]')) {
		const label = b.textContent;
		/** @type {ReturnType<typeof setTimeout> | undefined} */
		let timer;
		b.hidden = false;
		b.addEventListener('click', async () => {
			const block = b.closest('[data-code]');
			const code = block?.querySelector('code');
			const status = block?.querySelector('[role=status]');
			if (!code) return;
			try {
				await navigator.clipboard.writeText(code.textContent ?? '');
				b.textContent = b.dataset.copied ?? label;
				if (status) status.textContent = b.dataset.copied ?? '';
				clearTimeout(timer);
				timer = setTimeout(() => {
					b.textContent = label;
					if (status) status.textContent = '';
				}, 2000);
			} catch {
				/* no clipboard access: the text can still be selected by hand */
			}
		});
	}

	// Theme and palette.
	for (const input of /** @type {HTMLInputElement[]} */ (all(document, '[data-theme-choice] input'))) {
		const key = input.name === 'palette' ? 'palette' : 'theme';
		const now = doc.dataset[key] ?? (key === 'palette' ? 'ink' : 'system');
		input.checked = input.value === now;
		input.addEventListener('change', () => {
			const plain = input.value === 'system' || input.value === 'ink';
			if (plain) delete doc.dataset[key];
			else doc.dataset[key] = input.value;
			store.set(`prostir.${key}`, plain ? null : input.value);
		});
	}
	for (const el of all(document, '[data-theme-choice]')) el.hidden = false;
})();
