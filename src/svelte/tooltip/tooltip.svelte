<!--
@component
The tooltip content. It shows in the browser top layer and CSS anchor positioning places it,
so opening it does no JavaScript layout work.

`class`, `style`, and the other div props go to the content element. A wrapper element
(`np-TooltipPositioner`) holds the position and the gap.
-->
<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import {
		placement_align,
		placement_position_area,
		placement_position_try_fallbacks,
		placement_side,
	} from "../../layer/placement.ts";
	import "../../tooltip/tooltip.css";
	import { snapshot_reader } from "../svelte-utils.ts";
	import { tooltip_context_get } from "./tooltip-context.ts";
	import type { TooltipProps } from "./tooltip-types.ts";

	const {
		id,
		class: className,
		children,
		gutter = 8,
		unmountOnHide = true,
		interactive = true,
		onblur,
		...rest
	}: TooltipProps = $props();
	const generatedId = $props.id();
	const tooltip = tooltip_context_get("Tooltip");
	// Only this component updates when the tooltip opens or closes.
	const readSnapshot = snapshot_reader(tooltip);
	const snapshot = $derived(readSnapshot());
	const side = $derived(placement_side(snapshot.placement));
	const align = $derived(placement_align(snapshot.placement));

	const setPositioner: Attachment<HTMLDivElement> = (node) => {
		// Svelte fills the node before it is in the page. Chromium 153 then keeps the direction it had there, so
		// :dir(rtl) in arrow.css does not match. A new `dir` value makes Chromium read it again.
		node.dir = "rtl";
		node.removeAttribute("dir");
		tooltip.setPositioner(node);
		return () => tooltip.setPositioner(null);
	};

	const setContent: Attachment<HTMLDivElement> = (node) => {
		tooltip.setContent(node);
		return () => tooltip.setContent(null);
	};
</script>

{#if snapshot.open || !unmountOnHide}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<!-- The arrow reads both --np-Arrow names: it points at the anchor and stays inside the positioner box. -->
	<div
		{@attach setPositioner}
		popover="manual"
		class="np-TooltipPositioner np-ArrowHost"
		data-side={side}
		data-align={align}
		data-interactive={interactive ? undefined : "false"}
		style:--np-TooltipPositioner-anchor={tooltip.anchorName}
		style:--np-Arrow-anchor={tooltip.anchorName}
		style:--np-Arrow-box="{tooltip.anchorName}-box"
		style:--np-TooltipPositioner-gutter="{gutter}px"
		style:--np-TooltipPositioner-position-area={placement_position_area(snapshot.placement)}
		style:--np-TooltipPositioner-position-try-fallbacks={placement_position_try_fallbacks(snapshot.placement)}
		onpointerenter={(event) => {
			if (event.pointerType !== "touch") tooltip.contentEnter();
		}}
		onpointerleave={(event) => {
			if (event.pointerType !== "touch") tooltip.contentLeave(event.relatedTarget);
		}}
	>
		<!-- tabindex: clicking the text focuses the content instead of the page, so the anchor blur sees it and stays open. -->
		<div
			{...rest}
			{@attach setContent}
			id={id ?? generatedId}
			role="tooltip"
			tabindex="-1"
			class={["np-Tooltip", className]}
			data-side={side}
			data-align={align}
			data-open={snapshot.open ? "" : undefined}
			onblur={(event) => {
				onblur?.(event);
				// Focus that leaves the tooltip for the page closes it, like a blur on the anchor.
				if (!event.defaultPrevented) tooltip.blur(event.relatedTarget);
			}}
		>
			{@render children?.()}
		</div>
	</div>
{/if}
