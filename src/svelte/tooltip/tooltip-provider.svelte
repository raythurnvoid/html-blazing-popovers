<!--
@component
Owns one tooltip. Put `TooltipAnchor` and `Tooltip` inside it.

```svelte
<TooltipProvider placement="bottom">
	<TooltipAnchor>
		{#snippet render(props)}
			<button type="button" {...props}>Save</button>
		{/snippet}
	</TooltipAnchor>
	<Tooltip>
		Save the file
		<TooltipArrow />
	</Tooltip>
</TooltipProvider>
```
-->
<script lang="ts">
	import { setContext, untrack } from "svelte";
	import { createTooltip } from "../../tooltip/tooltip-controller.ts";
	import { TOOLTIP_CONTEXT } from "./tooltip-context.ts";
	import type { TooltipProviderProps } from "./tooltip-types.ts";

	const {
		children,
		placement = "top",
		timeout = 500,
		skipTimeout = 300,
		consumeEscape = true,
		closeOnPress = false,
		open,
		setOpen,
	}: TooltipProviderProps = $props();
	const options = $derived({ placement, timeout, skipTimeout, consumeEscape, closeOnPress, open, setOpen });
	const tooltip = createTooltip(untrack(() => options));
	setContext(TOOLTIP_CONTEXT, tooltip);

	$effect(() => {
		const next = options;
		// configure() can call another tooltip's setOpen. What that reads must not run this effect again.
		untrack(() => tooltip.configure(next));
	});

	$effect(() => () => tooltip.destroy());
</script>

{@render children?.()}
