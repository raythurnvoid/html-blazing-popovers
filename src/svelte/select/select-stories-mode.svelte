<!-- A labeled select with a value that the story owns, the shape most stories need. -->
<script lang="ts">
	import {
		Select,
		SelectItem,
		SelectLabel,
		SelectPopover,
		SelectProvider,
		type SelectPopoverProps,
		type SelectProviderProps,
	} from "./select.ts";

	let {
		label = "Mode",
		value = "Agent",
		setValue,
		popover,
		children,
		...provider
	}: Pick<SelectProviderProps<string>, "value" | "setValue" | "open" | "setOpen" | "children"> & {
		label?: string;
		popover?: Omit<SelectPopoverProps, "children">;
	} = $props();
</script>

<SelectProvider
	{...provider}
	{value}
	setValue={(next: string) => {
		setValue?.(next);
		value = next;
	}}
>
	<SelectLabel class="story-label">{label}</SelectLabel>
	<Select class="story-trigger">{value || "Choose"}</Select>
	<SelectPopover class="story-Select" gutter={4} {...popover}>
		{#if children}
			{@render children()}
		{:else}
			{#each ["Agent", "Ask", "Plan", "Review"] as mode (mode)}
				<SelectItem value={mode} disabled={mode === "Plan"} class="story-option">{mode}</SelectItem>
			{/each}
		{/if}
	</SelectPopover>
</SelectProvider>
