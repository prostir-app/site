<script lang="ts">
	import Layout from '#lib/ui/Layout.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ButtonRow from '#lib/ui/ButtonRow.svelte';
</script>

<Layout
	title="Prostir"
	description="Prostir adds virtual monitors to a Linux computer with KDE Plasma or Hyprland, around you in a Meta Quest headset. Free and open source."
>
	<h1>Virtual monitors for Linux in a Meta Quest headset</h1>
	<p>
		Prostir adds real monitors to KDE Plasma and Hyprland and shows them around you in the
		headset, over Wi-Fi or a USB cable. Free and open source, no account needed.
	</p>
	<ButtonRow>
		<Button href="https://github.com/OlexiyOdarchuk/prostir/releases">Download</Button>
		<Button href="https://github.com/OlexiyOdarchuk/prostir#readme" variant="secondary">Read the guide</Button>
	</ButtonRow>
</Layout>
