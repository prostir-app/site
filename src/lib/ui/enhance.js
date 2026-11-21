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
	/** @param {string | null} os @param {boolean} remember */
	const pick = (os, remember) => {
		for (const g of groups) {
			const tabs = all(g, '[role=tab]');
			const panels = all(g, '[data-os]');
			const chosen = panels.some((p) => p.dataset.os === os) ? os : panels[0]?.dataset.os;
			panels.forEach((p, i) => {
				const on = p.dataset.os === chosen;
				p.hidden = !on;
				tabs[i]?.setAttribute('aria-selected', String(on));
				if (tabs[i]) tabs[i].tabIndex = on ? 0 : -1;
			});
		}
		if (remember && os) store.set(OS_KEY, os);
	};
	for (const g of groups) {
		const list = g.querySelector('[role=tablist]');
		const tabs = all(g, '[role=tab]');
		const panels = all(g, '[data-os]');
		if (!list || tabs.length !== panels.length) continue;
		panels.forEach((p, i) => {
			p.setAttribute('role', 'tabpanel');
			p.setAttribute('aria-labelledby', tabs[i]?.id ?? '');
		});
		tabs.forEach((t, i) => {
			t.addEventListener('click', () => pick(panels[i]?.dataset.os ?? null, true));
			t.addEventListener('keydown', (e) => {
				const keys = /** @type {Record<string, number>} */ ({
					ArrowRight: i + 1,
					ArrowLeft: i - 1,
					Home: 0,
					End: tabs.length - 1
				});
				const to = keys[e.key];
				if (to === undefined) return;
				e.preventDefault();
				const j = (to + tabs.length) % tabs.length;
				pick(panels[j]?.dataset.os ?? null, true);
				tabs[j]?.focus();
			});
		});
		/** @type {HTMLElement} */ (list).hidden = false;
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
