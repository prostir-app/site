// Search (SearchDialog), loaded by enhance.js the first time search opens. It loads the
// index of this language (Pagefind, built after the site by scripts/search.js) and shows
// up to eight results as you type. The status line says what is happening: loading, how
// many found, nothing found, or that search did not load.

/** @param {HTMLDialogElement} dlg */
export async function init(dlg) {
	const input = /** @type {HTMLInputElement} */ (dlg.querySelector('input'));
	const state = /** @type {HTMLElement} */ (dlg.querySelector('[role=status]'));
	const results = /** @type {HTMLElement} */ (dlg.querySelector('ol'));
	/** @param {string} k @param {string | number} [n] @param {string} [q] */
	const say = (k, n = '', q = '') => {
		state.textContent = (state.dataset[k] ?? '').replace('%n', String(n)).replace('%q', q);
	};

	say('loading');
	// A path, so the bundler leaves it alone: the index is written after the build.
	const url = '/pagefind/pagefind.js';
	const pf = await import(/* @vite-ignore */ url);
	await pf.options({ baseUrl: '/' });
	say('idle');

	// The dialog closes on Escape, Close, or a press outside it. A search field eats the
	// first Escape to clear itself; here one Escape closes.
	input.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			dlg.close();
		}
	});

	let seq = 0;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let t;
	const run = async () => {
		const q = input.value.trim();
		const my = ++seq;
		results.replaceChildren();
		if (!q) return say('idle');
		const r = await pf.search(q);
		if (my !== seq) return;
		const data = await Promise.all(r.results.slice(0, 8).map((/** @type {any} */ x) => x.data()));
		if (my !== seq) return;
		if (!data.length) return say('empty', 0, q);
		say('count', data.length, q);
		for (const d of data) {
			const sub = d.sub_results?.[0];
			const li = document.createElement('li');
			const a = document.createElement('a');
			a.href = sub?.url ?? d.url;
			const strong = document.createElement('strong');
			strong.textContent = sub?.title && sub.title !== d.meta.title ? `${d.meta.title}: ${sub.title}` : d.meta.title;
			const span = document.createElement('span');
			span.innerHTML = sub?.excerpt ?? d.excerpt; // Pagefind's excerpt: escaped text with <mark>
			a.append(strong, span);
			a.addEventListener('click', () => dlg.close());
			li.append(a);
			results.append(li);
		}
	};
	input.addEventListener('input', () => {
		clearTimeout(t);
		t = setTimeout(run, 140);
	});
	// Typed while the index was loading.
	if (input.value.trim()) run();
}
