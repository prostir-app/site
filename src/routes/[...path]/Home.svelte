<!--
	The home page: the hero scene, then what Prostir does, who it is for, the ways into the
	site, the comparison near the end, privacy and what is next. Every word comes from
	content/<code>/index.md; the names of systems and headsets from site/data/.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { href } from '#lib/site/href.ts';
	import { fillData, installSystems, compareDraft, compareSummary } from '#lib/site/data.ts';
	import { localMedia } from '#lib/site/media.ts';
	import type { PageMeta } from '#lib/site/content.ts';
	import type { IconName } from '#lib/ui/Icon.svelte';
	import HeroScene from '#lib/ui/HeroScene.svelte';
	import Monitor from '#lib/ui/Monitor.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Video from '#lib/ui/Video.svelte';
	import Figure from '#lib/ui/Figure.svelte';
	import Note from '#lib/ui/Note.svelte';
	import InstallMini from '#lib/ui/InstallMini.svelte';
	import ActionLink from '#lib/ui/ActionLink.svelte';
	import HomeSections from '#lib/ui/HomeSections.svelte';
	import Section from '#lib/ui/Section.svelte';
	import FeatureGrid from '#lib/ui/FeatureGrid.svelte';
	import ScenarioList from '#lib/ui/ScenarioList.svelte';
	import EntryGrid from '#lib/ui/EntryGrid.svelte';
	import EntryCard from '#lib/ui/EntryCard.svelte';
	import LinkChips from '#lib/ui/LinkChips.svelte';
	import LinkList from '#lib/ui/LinkList.svelte';
	import CardList from '#lib/ui/CardList.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Band from '#lib/ui/Band.svelte';
	import Columns from '#lib/ui/Columns.svelte';
	import Panel from '#lib/ui/Panel.svelte';
	import PlanList from '#lib/ui/PlanList.svelte';

	type Link = { label: string; path: string };
	interface Home {
		hero: { heading: string; lead: string; facts: string; install: string; second: string };
		monitors: {
			video: { title: string; short: string; play: string; note: string };
			arrangement: { title: string; short: string; alt: string; note: string };
			install: { title: string; short: string; more: string };
			menu: { title: string; short: string; alt: string; note: string };
			desktop: { title: string; short: string; text: string[]; link: string };
		};
		features: { title: string; intro: string; items: { icon: IconName; title: string; text: string; version?: string }[]; photo_alt: string; caption: string };
		who: { title: string; intro: string; items: { title: string; text: string; link?: Link }[] };
		install_entry: { title: string; text: string; systems_label: string; go: string };
		help_entry: { title: string; text: string; questions: Link[]; go: string };
		guides_entry: { title: string; text: string; cards: { icon: IconName; title: string; text: string; path: string }[] };
		better: { title: string; go: string };
		privacy: { title: string; text: string; link: string };
		plans: { title: string; intro: string };
	}

	let { meta }: { meta: PageMeta } = $props();
	const h = $derived(meta as unknown as PageMeta & Home);
	const mon = $derived(h.monitors);
	const menuShot = localMedia('menu-monitors.webp');
	// What Prostir has and the others do not, and where they are ahead: from the comparison's data.
	const summary = compareSummary();
</script>

<HeroScene
	heading={fillData(h.hero.heading)}
	lead={fillData(h.hero.lead)}
	facts={fillData(h.hero.facts)}
	left={mon.video.short}
	right={mon.desktop.short}
>
	{#snippet actions()}
		<Button href={href('/install/')} icon="install" wide>{h.hero.install}</Button>
		<Button href="#what" variant="ghost">{h.hero.second}</Button>
	{/snippet}
	<Monitor id="m-video" place={-2} title={mon.video.title} short={mon.video.short} icon="play" name="Prostir-5" size="2560 × 1440">
		<Video src="/media/demo-960.mp4" poster="/media/demo-poster.webp" label={mon.video.play} />
		<Note>{mon.video.note}</Note>
	</Monitor>
	<Monitor id="m-arrangement" place={-1} title={mon.arrangement.title} short={mon.arrangement.short} icon="arc" name="Prostir-1" size="3440 × 1440" photo>
		<Figure src="/media/hyprland-720.webp" alt={mon.arrangement.alt} width={720} height={405} bare />
		<Note>{mon.arrangement.note}</Note>
	</Monitor>
	<Monitor id="m-install" place={0} title={mon.install.title} short={mon.install.short} icon="install" name="Prostir-2" size="2560 × 1440" primary>
		<InstallMini more={mon.install.more} moreHref={href('/install/')} />
	</Monitor>
	<Monitor id="m-menu" place={1} title={mon.menu.title} short={mon.menu.short} icon="headset" name="Prostir-3" size="2560 × 1440" photo>
		<Figure src={menuShot} alt={mon.menu.alt} width={800} height={600} bare />
		<Note>{mon.menu.note}</Note>
	</Monitor>
	<Monitor id="m-desktop" place={2} title={mon.desktop.title} short={mon.desktop.short} icon="laptop" name="Prostir-4" size="1440 × 2560" portrait>
		{#each mon.desktop.text as p (p)}<p>{fillData(p)}</p>{/each}
		<ActionLink href={href('/install/#systems')}>{mon.desktop.link}</ActionLink>
	</Monitor>
</HeroScene>

<HomeSections>
	<Section id="what" title={h.features.title} intro={h.features.intro} cap={['Prostir-1', '3440 × 1440']}>
		<FeatureGrid items={h.features.items} />
		<Figure
			src="/media/headset-720.webp"
			srcset="/media/headset-720.webp 720w, /media/headset-1280.webp 1280w"
			sizes="(max-width: 959px) 100vw, 1100px"
			alt={h.features.photo_alt}
			width={1280}
			height={720}
			caption={h.features.caption}
		/>
	</Section>

	<Section id="who" title={h.who.title} intro={h.who.intro}>
		<ScenarioList items={h.who.items.map((s) => ({ title: fillData(s.title), text: s.text, ...(s.link ? { link: { label: s.link.label, href: href(s.link.path) } } : {}) }))} />
	</Section>

	<EntryGrid>
		<EntryCard id="entry-install" title={h.install_entry.title} text={h.install_entry.text} icon="install" span={7} cap={['Prostir-2', '2560 × 1440']}>
			<LinkChips label={h.install_entry.systems_label} items={installSystems().map((s) => ({ label: s.name, own: s.own, href: href(`/install/#${s.id}`) }))} />
			<Button href={href('/install/')}>{h.install_entry.go}</Button>
		</EntryCard>
		<EntryCard id="entry-help" title={h.help_entry.title} text={h.help_entry.text} icon="help" span={5} cap={['Prostir-4', '1440 × 2560']}>
			<LinkList items={h.help_entry.questions.map((q) => ({ label: q.label, href: href(q.path) }))} />
			<ActionLink href={href('/help/')}>{h.help_entry.go}</ActionLink>
		</EntryCard>
		<EntryCard id="entry-guides" title={h.guides_entry.title} text={h.guides_entry.text} icon="cable" span={12} cap={['Prostir-5', '2560 × 1440']}>
			<CardList>
				{#each h.guides_entry.cards as c (c.path)}
					<Card title={c.title} href={href(c.path)} icon={c.icon}><p>{c.text}</p></Card>
				{/each}
			</CardList>
		</EntryCard>
	</EntryGrid>

	<Band id="better" title={h.better.title}>
		<ul>
			{#each summary.wins as item (item)}<li>{item}</li>{/each}
		</ul>
		<p>{summary.ahead}</p>
		{#if compareDraft}<p>{m.compare_draft_short({ date: m.compare_check_date() })}</p>{/if}
		{#snippet aside()}
			<Card title={h.better.go} href={href('/compare/')} icon="compare" big />
		{/snippet}
	</Band>

	<Columns>
		<Panel id="privacy" title={h.privacy.title} icon="privacy">
			<p>{h.privacy.text}</p>
			<p><a href="https://prostir.ishawyha.dev/privacy.html">{h.privacy.link}</a></p>
		</Panel>
		<Panel id="plans" title={h.plans.title} icon="plans">
			<p>{h.plans.intro}</p>
			<PlanList />
		</Panel>
	</Columns>
</HomeSections>
