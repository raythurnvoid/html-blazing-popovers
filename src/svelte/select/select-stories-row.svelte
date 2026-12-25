<!-- A row with a star button, like t3-chat's Past chats picker. The star is a Tab stop only on the active
row, and a click or a key on it does not pick the row. -->
<script lang="ts">
	import { SelectItem, type SelectItemProps } from "./select.ts";

	const {
		value,
		starred,
		onStarredChange,
	}: { value: string; starred: boolean; onStarredChange: (starred: boolean) => void } = $props();
	const isActive = SelectItem.useActive(() => value);

	const handleItemClickBehavior: NonNullable<SelectItemProps["setValueOnClick"]> = (event) =>
		!(event.target instanceof Element && event.target.closest("[data-thread-row-action]"));
</script>

<SelectItem
	{value}
	class="story-option story-row-option"
	hideOnClick={handleItemClickBehavior}
	setValueOnClick={handleItemClickBehavior}
>
	<!-- The click still reaches the option. Its setValueOnClick and hideOnClick rules above keep the row
	unpicked and the list open. -->
	<span>{value}</span><button
		type="button"
		data-thread-row-action=""
		tabindex={isActive() ? 0 : -1}
		aria-pressed={starred}
		aria-label={starred ? `Remove ${value} from favorites` : `Add ${value} to favorites`}
		onmousedown={(event) => {
			event.preventDefault();
			event.stopPropagation();
		}}
		onclick={() => onStarredChange(!starred)}
	>
		★
	</button>
</SelectItem>
