<!--
	The component gallery: every UI kit component in both palettes, light and dark. Built
	for development and previews; scripts/postbuild.js leaves it out of the published
	site, and it never asks to be indexed. The accessibility tests run on it.
-->
<script lang="ts">
	import Layout from '#lib/ui/Layout.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonRow from '#lib/ui/ButtonRow.svelte';
	import Card from '#lib/ui/Card.svelte';
	import CardGrid from '#lib/ui/CardGrid.svelte';
	import Callout from '#lib/ui/Callout.svelte';
	import CodeBlock from '#lib/ui/CodeBlock.svelte';
	import OsTabs from '#lib/ui/OsTabs.svelte';
	import OsTab from '#lib/ui/OsTab.svelte';
	import Figure from '#lib/ui/Figure.svelte';
	import Legend from '#lib/ui/Legend.svelte';
	import ComparisonTable, { type ComparisonGroup } from '#lib/ui/ComparisonTable.svelte';
	import KitScheme from '#lib/ui/kit/KitScheme.svelte';
	import KitSwatches from '#lib/ui/kit/KitSwatches.svelte';

	const schemes = [
		{ scheme: 'ink-light', label: 'Prostir, light' },
		{ scheme: 'ink-dark', label: 'Prostir, dark' },
		{ scheme: 'graphite-light', label: 'Neutral, light' },
		{ scheme: 'graphite-dark', label: 'Neutral, dark' }
	] as const;

	const systems = [
		{ id: 'arch', label: 'Arch' },
		{ id: 'fedora', label: 'Fedora' },
		{ id: 'opensuse', label: 'openSUSE' },
		{ id: 'debian-ubuntu', label: 'Debian and Ubuntu' },
		{ id: 'nix', label: 'Nix' }
	];

	// Sample rows to show the layout; the programs are made up.
	const groups: ComparisonGroup[] = [
		{
			label: 'Linux',
			rows: [
				{ label: 'KDE Plasma', cells: [{ value: 'yes', word: 'New monitors' }, { value: 'partial', word: 'Existing screens only' }, { value: 'no' }, { value: 'unknown' }] },
				{ label: 'Hyprland', cells: [{ value: 'yes', word: 'New monitors' }, { value: 'no' }, { value: 'no' }, { value: 'partial', word: 'Existing screens only' }] }
			]
		},
		{
			label: 'Sound',
			rows: [
				{ label: 'Computer sound in the headset', cells: [{ value: 'yes' }, { value: 'yes' }, { value: 'unknown' }, { value: 'yes' }] },
				{ label: 'Headset microphone on the computer', cells: [{ value: 'yes' }, { value: 'no' }, { value: 'yes', note: 'on one system only' }, { value: 'no' }] }
			]
		},
		{
			label: 'Terms',
			rows: [
				{ label: 'Free', cells: [{ value: 'yes' }, { value: 'partial', note: 'paid plan' }, { value: 'no' }, { value: 'yes' }] },
				{ label: 'Open source', cells: [{ value: 'yes' }, { value: 'no' }, { value: 'no' }, { value: 'yes' }] }
			]
		}
	];

	const fedora = `# Fedora 45. Fedora 44: Fedora_44
sudo dnf config-manager addrepo --from-repofile=https://download.opensuse.org/repositories/home:iShawyha:prostir/Fedora_45/home:iShawyha:prostir.repo
sudo dnf install prostir`;
</script>

{#snippet specimens(scheme: string)}
	<h3>Colours</h3>
	<KitSwatches />

	<h3>Button</h3>
	<ButtonRow>
		<Button href="#top">Download</Button>
		<Button href="#top" variant="secondary">Read the guide</Button>
		<Button variant="secondary">A button</Button>
	</ButtonRow>

	<h3>Card</h3>
	<CardGrid>
		<Card title="Fedora" href="#top"><p>Fedora 44 and 45, from a repository with updates.</p></Card>
		<Card title="Arch" href="#top"><p>From the AUR.</p></Card>
		<Card title="Without a link"><p>A card can also just hold text.</p></Card>
	</CardGrid>

	<h3>Callout</h3>
	<Callout><p>The headset and the computer must be on the same network.</p></Callout>
	<Callout kind="tip"><p>A USB cable gives the steadiest picture.</p></Callout>
	<Callout kind="warning"><p>The cable needs developer mode on the headset.</p></Callout>
	<Callout kind="danger"><p>This removes every saved layout.</p></Callout>
	<Callout kind="untranslated"><p>This page is shown in English.</p></Callout>

	<h3>Code block</h3>
	<CodeBlock code={fedora} />
	<CodeBlock lang="toml" label="window-theme.toml" code={'[light]\naccent = "#2A63E0"  # the main action'} />

	<h3>System tabs</h3>
	<OsTabs items={systems} level={4}>
		<OsTab os="arch"><CodeBlock code="yay -S prostir-bin" /></OsTab>
		<OsTab os="fedora"><CodeBlock code={fedora} /></OsTab>
		<OsTab os="opensuse"><CodeBlock code="sudo zypper install prostir" /></OsTab>
		<OsTab os="debian-ubuntu"><CodeBlock code="sudo apt update && sudo apt install prostir" /></OsTab>
		<OsTab os="nix"><CodeBlock code="nix profile install github:OlexiyOdarchuk/prostir" /></OsTab>
	</OsTabs>

	<h3>Comparison table</h3>
	<Legend />
	<ComparisonTable caption="Main features, sample data, {scheme}" products={['Prostir', 'Program A', 'Program B', 'Program C']} {groups} highlight={0} />

	<h3>Figure</h3>
	<Figure src="/media/menu-pc.png" alt="The headset menu with the list of computers" width={1280} height={960} caption="The menu in the headset." />
{/snippet}

<Layout title="UI kit" description="Every component of the site in both palettes, light and dark. For development and previews only." noindex>
	<h1 id="top">UI kit</h1>
	<p>Every component of the site in both palettes, light and dark.</p>
	{#each schemes as s (s.scheme)}
		<KitScheme scheme={s.scheme} label={s.label}>
			{@render specimens(s.label)}
		</KitScheme>
	{/each}
</Layout>
