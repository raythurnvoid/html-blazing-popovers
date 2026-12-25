<!-- A button with its own tooltip, for the stories. It passes the props of another widget to the button. -->
<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { Tooltip, TooltipAnchor, TooltipProvider } from "./tooltip/tooltip.ts";

	const { tip, children, ...rest }: Omit<HTMLAttributes<HTMLElement>, "children"> & { tip: string; children: Snippet } =
		$props();
</script>

<TooltipProvider placement="top">
	<TooltipAnchor {...rest}>
		{#snippet render(props)}
			<button type="button" {...props}>{@render children()}</button>
		{/snippet}
	</TooltipAnchor>
	<Tooltip class="story-Tooltip">{tip}</Tooltip>
</TooltipProvider>
