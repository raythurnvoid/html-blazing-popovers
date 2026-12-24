<script lang="ts">
	import { untrack } from "svelte";
	import { tooltip_context_get } from "./tooltip-context.ts";
	import Tooltip from "./tooltip.svelte";
	import type { TooltipProps } from "./tooltip-types.ts";

	const { text, tooltipProps }: { text: string; tooltipProps: TooltipProps } = $props();
	const tooltip = tooltip_context_get("tooltip()");

	// The text can become empty while the tooltip is open.
	$effect(() => {
		if (!text) untrack(() => tooltip.request(false));
	});
</script>

<Tooltip {...tooltipProps}>{text}</Tooltip>
