<!--
	Installing on the PC, one tab per system, from site/data/install.json: the words above
	the commands and the commands with Copy. The tab ids are the address anchors
	(/install/#fedora opens Fedora).
-->
<script lang="ts">
	import { installSystems, defaultSystem } from '#lib/site/data.ts';
	import OsTabs from './OsTabs.svelte';
	import OsTab from './OsTab.svelte';
	import CodeBlock from './CodeBlock.svelte';

	let { level = 3 }: { level?: 2 | 3 | 4 } = $props();
	const systems = installSystems();
</script>

<OsTabs items={systems.map((s) => ({ id: s.id, label: s.name, own: s.own }))} {level} anchors initial={defaultSystem}>
	{#each systems as s (s.id)}
		<OsTab os={s.id}>
			<p>{s.note}</p>
			<CodeBlock code={s.code} />
		</OsTab>
	{/each}
</OsTabs>
