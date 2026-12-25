<!--
@component
An arrow that points from `Tooltip` to its anchor. Put it inside `Tooltip`.

It points at the anchor's center and moves to the other side when the browser flips the tooltip.
It takes its fill and stroke from the tooltip's background and border, or from a ring box-shadow.
-->
<script lang="ts">
	import { placement_side } from "../../layer/placement.ts";
	import LayerArrow from "../layer/arrow.svelte";
	import { snapshot_reader } from "../svelte-utils.ts";
	import { tooltip_context_get } from "./tooltip-context.ts";
	import type { TooltipArrowProps } from "./tooltip-types.ts";

	const { class: className, size = 16, borderWidth, ...rest }: TooltipArrowProps = $props();
	// Read the colors again on each open. A theme switch can change them while the tooltip is closed.
	const readSnapshot = snapshot_reader(tooltip_context_get("TooltipArrow"));
	const snapshot = $derived(readSnapshot());
</script>

<LayerArrow
	{...rest}
	class={["np-TooltipArrow", className]}
	{size}
	{borderWidth}
	open={snapshot.open}
	side={placement_side(snapshot.placement)}
/>
