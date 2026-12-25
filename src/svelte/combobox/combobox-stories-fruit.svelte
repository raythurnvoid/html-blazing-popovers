<!-- A labeled combobox whose text the story owns, and a list the story filters. -->
<script lang="ts">
	import {
		Combobox,
		ComboboxCancel,
		ComboboxItem,
		ComboboxLabel,
		ComboboxPopover,
		ComboboxProvider,
		type ComboboxProviderProps,
	} from "./combobox.ts";

	const {
		label = "Fruit",
		cancel = false,
		...provider
	}: Pick<ComboboxProviderProps, "open" | "setOpen"> & { label?: string; cancel?: boolean } = $props();

	const FRUITS = ["Apple", "Apricot", "Banana", "Blueberry", "Cherry", "Grape", "Lemon", "Mango"];
	let text = $state("");
	const shown = $derived(FRUITS.filter((fruit) => fruit.toLowerCase().includes(text.toLowerCase())));
</script>

<ComboboxProvider value={text} setValue={(value) => (text = value)} {...provider}>
	<ComboboxLabel class="story-label">{label}</ComboboxLabel>
	<span class="story-input-row">
		<Combobox class="story-input" />
		{#if cancel}<ComboboxCancel class="story-cancel">×</ComboboxCancel>{/if}
	</span>
	<ComboboxPopover class="story-Combobox" gutter={4} aria-label="{label} suggestions">
		{#each shown as fruit (fruit)}
			<ComboboxItem value={fruit} class="story-option" disabled={fruit === "Cherry"}>{fruit}</ComboboxItem>
		{/each}
	</ComboboxPopover>
	<output data-testid="text">{text}</output>
</ComboboxProvider>
