<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Layout from '#lib/ui/Layout.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonRow from '#lib/ui/ButtonRow.svelte';
</script>

<Layout title="Prostir" description={m.home_description()}>
	<h1>{m.home_heading()}</h1>
	<p>{m.home_lead()}</p>
	<ButtonRow>
		<Button href="https://github.com/OlexiyOdarchuk/prostir/releases">{m.home_download()}</Button>
		<Button href="https://github.com/OlexiyOdarchuk/prostir#readme" variant="secondary">{m.home_guide()}</Button>
	</ButtonRow>
</Layout>
