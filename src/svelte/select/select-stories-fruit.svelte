<!-- A select with a search input. -->
<script lang="ts">
	import { Select, SelectItem, SelectList, SelectPopover, SelectProvider, SelectSearch } from "./select.ts";

	const { label, onPick }: { label: string; onPick: (value: string) => void } = $props();

	const FRUITS = ["Apple", "Apricot", "Banana", "Blueberry", "Cherry", "Grape", "Lemon", "Mango"];
	let value = $state("Banana");
	let filter = $state("");
	const shown = $derived(FRUITS.filter((fruit) => fruit.toLowerCase().includes(filter.toLowerCase())));
</script>

<SelectProvider
	{value}
	setValue={(next: string) => {
		onPick(next);
		value = next;
	}}
	setOpen={(open) => {
		if (!open) filter = "";
	}}
>
	<Select class="story-trigger" aria-label="{label}: {value}">{value}</Select>
	<SelectPopover class="story-Select" gutter={4} aria-label="{label} options">
		<SelectSearch
			class="story-search"
			aria-label="Search {label}"
			autoSelect
			oninput={(event) => (filter = event.currentTarget.value)}
		/>
		{#if shown.length === 0}
			<div class="story-empty">No results</div>
		{:else}
			<SelectList aria-label="{label} list">
				{#each shown as fruit (fruit)}
					<SelectItem value={fruit} class="story-option">{fruit}</SelectItem>
				{/each}
			</SelectList>
		{/if}
	</SelectPopover>
</SelectProvider>
