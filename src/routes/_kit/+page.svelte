<!--
	The component gallery: the UI kit in both palettes, light and dark. Built for
	development and previews; scripts/postbuild.js leaves it out of the published site,
	and it never asks to be indexed. The accessibility tests run on it.
-->
<script lang="ts">
	import Layout from '#lib/ui/Layout.svelte';
	import Article from '#lib/ui/Article.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonRow from '#lib/ui/ButtonRow.svelte';
	import ActionLink from '#lib/ui/ActionLink.svelte';
	import Card from '#lib/ui/Card.svelte';
	import CardList from '#lib/ui/CardList.svelte';
	import Callout from '#lib/ui/Callout.svelte';
	import CodeBlock from '#lib/ui/CodeBlock.svelte';
	import OsTabs from '#lib/ui/OsTabs.svelte';
	import OsTab from '#lib/ui/OsTab.svelte';
	import Figure from '#lib/ui/Figure.svelte';
	import Legend from '#lib/ui/Legend.svelte';
	import ComparisonTable, { type ComparisonRow } from '#lib/ui/ComparisonTable.svelte';
	import LinkChips from '#lib/ui/LinkChips.svelte';
	import LinkList from '#lib/ui/LinkList.svelte';
	import MonitorCap from '#lib/ui/MonitorCap.svelte';
	import KitScheme from '#lib/ui/kit/KitScheme.svelte';
	import KitSwatches from '#lib/ui/kit/KitSwatches.svelte';
	import KitIcons from '#lib/ui/kit/KitIcons.svelte';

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
		{ id: 'debian', label: 'Debian, Ubuntu' },
		{ id: 'nix', label: 'Nix' }
	];

	// Sample rows to show the layout; the programs are made up.
	const products = [
		{ id: 'prostir', name: 'Prostir', mark: 'own' as const },
		{ id: 'a', name: 'Program A', mark: 'mono' as const, mono: 'PA' },
		{ id: 'b', name: 'Program B', mark: 'logo' as const },
		{ id: 'c', name: 'Program C', mark: 'mono' as const, mono: 'PC' }
	];
	const rows: ComparisonRow[] = [
		{ id: 'r1', label: 'New monitors on the desktop', cells: [{ value: 'yes' }, { value: 'partial', note: 'existing screens only' }, { value: 'no' }, { value: 'unknown' }] },
		{ id: 'r2', label: 'Headset microphone on the computer', cells: [{ value: 'yes' }, { value: 'no' }, { value: 'yes', note: 'on one system only' }, { value: 'fill' }] },
		{ id: 'r3', label: 'Free', cells: [{ value: 'yes' }, { value: 'partial', note: 'paid plan' }, { value: 'no' }, { value: 'yes' }] }
	];

	const fedora = `# Fedora 45. Fedora 44: Fedora_44
sudo dnf config-manager addrepo --from-repofile=https://download.opensuse.org/repositories/home:iShawyha:prostir/Fedora_45/home:iShawyha:prostir.repo
sudo dnf install prostir`;
</script>

{#snippet specimens(scheme: string)}
	<h3>Colours</h3>
	<KitSwatches />

	<h3>Icons</h3>
	<KitIcons />

	<h3>Links</h3>
	<p>In the text a link has the accent ink and a thin underline that fills in on hover or focus: open the <a href="/install/">install guide</a> or see <a href="/help/#no-pc">why the headset does not find the PC</a>.</p>
	<ButtonRow>
		<ActionLink href="/help/">All problems and questions</ActionLink>
		<ActionLink href="https://github.com/OlexiyOdarchuk/prostir" external>GitHub</ActionLink>
	</ButtonRow>

	<h3>Buttons</h3>
	<ButtonRow>
		<Button href="/install/" icon="install">Install Prostir</Button>
		<Button href="/#what" variant="ghost">What Prostir does</Button>
		<Button variant="quiet">A quiet button</Button>
	</ButtonRow>

	<h3>Cards</h3>
	<CardList>
		<Card title="USB cable" href="/guides/usb-cable/" icon="cable"><p>Connect the headset with a USB-C cable when Wi-Fi does not suit.</p></Card>
		<Card title="Local API" href="/local-api/" icon="opensource"><p>prostir ctl, D-Bus and hot keys.</p></Card>
	</CardList>
	<Card title="The full comparison" href="/compare/" icon="compare" big />

	<h3>Chips and link lists</h3>
	<LinkChips label="Systems" items={systems.map((s) => ({ label: s.label, href: `/install/#${s.id}` }))} />
	<LinkList items={[{ label: 'The headset does not find the PC', href: '/help/#no-pc' }, { label: 'No picture', href: '/help/#no-picture' }]} />

	<h3>Monitor caption</h3>
	<MonitorCap name="Prostir-2" size="2560 × 1440" />

	<h3>Callouts</h3>
	<Callout><p>The headset and the computer must be on the same network.</p></Callout>
	<Callout kind="tip"><p>A USB cable gives the steadiest picture.</p></Callout>
	<Callout kind="warning"><p>The cable needs developer mode on the headset.</p></Callout>
	<Callout kind="danger"><p>This removes every saved layout.</p></Callout>
	<Callout kind="draft"><p>These cells are not checked yet.</p></Callout>

	<h3>Code</h3>
	<CodeBlock code={fedora} />
	<CodeBlock lang="toml" label="window-theme.toml" code={'[light]\naccent = "#2A63E0"  # the main action'} />

	<h3>System tabs</h3>
	<OsTabs items={systems} level={4}>
		<OsTab os="arch"><CodeBlock code="yay -S prostir-bin" /></OsTab>
		<OsTab os="fedora"><CodeBlock code={fedora} /></OsTab>
		<OsTab os="opensuse"><CodeBlock code="sudo zypper install prostir" /></OsTab>
		<OsTab os="debian"><CodeBlock code="sudo apt update && sudo apt install prostir" /></OsTab>
		<OsTab os="nix"><CodeBlock code="nix profile install github:OlexiyOdarchuk/prostir" /></OsTab>
	</OsTabs>

	<h3>Comparison</h3>
	<Legend withFill />
	<ComparisonTable caption="Sample comparison, {scheme}" {products} {rows} anchors={false} />

	<h3>Figure</h3>
	<Figure src="/media/headset-720.webp" alt="Three virtual monitors around the user in the headset" width={720} height={405} caption="A capture from the headset." />
{/snippet}

<Layout title="UI kit" description="Every component of the site in both palettes, light and dark. For development and previews only.">
	<Article variant="wide" title="UI kit" lead="Every component of the site in both palettes, light and dark. For development and previews; not published." path="/_kit/">
		{#each schemes as s (s.scheme)}
			<KitScheme scheme={s.scheme} label={s.label}>
				{@render specimens(s.label)}
			</KitScheme>
		{/each}
	</Article>
</Layout>
