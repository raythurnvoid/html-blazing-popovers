<!--
@component
The popup next to the input. It is the `role="listbox"`, or a `role="dialog"` when it contains a
`ComboboxList`. It shows in the browser top layer and CSS anchor positioning places it, so it follows the
input when the page scrolls.

`class`, `style`, and the other div props go to the content element. A wrapper element
(`np-ComboboxPositioner`) holds the position and the gap.
-->
<script lang="ts">
	import { setContext } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import "../../combobox/combobox.css";
	import {
		placement_align,
		placement_position_area,
		placement_position_try_fallbacks,
		placement_side,
	} from "../../layer/placement.ts";
	import { snapshot_reader } from "../svelte-utils.ts";
	import { COMBOBOX_IN_POPOVER_CONTEXT, combobox_context_get } from "./combobox-context.ts";
	import type { ComboboxPopoverProps } from "./combobox-types.ts";

	const {
		id,
		class: className,
		children,
		gutter = 0,
		sameWidth = false,
		overflowPadding = 8,
		unmountOnHide = false,
		blurOnHoverEnd = true,
		onpointermove,
		onpointerleave,
		onmousedown,
		...rest
	}: ComboboxPopoverProps = $props();
	const generatedId = $props.id();
	const combobox = combobox_context_get("ComboboxPopover");
	setContext(COMBOBOX_IN_POPOVER_CONTEXT, true);
	// Only this component updates when the list opens or closes, or when a ComboboxList comes or goes.
	const readSnapshot = snapshot_reader(combobox);
	const snapshot = $derived(readSnapshot());
	const side = $derived(placement_side(snapshot.placement));
	const align = $derived(placement_align(snapshot.placement));

	const setPositioner: Attachment<HTMLDivElement> = (node) => {
		combobox.setPositioner(node);
		return () => combobox.setPositioner(null);
	};

	const setContent: Attachment<HTMLDivElement> = (node) => {
		combobox.setContent(node);
		return () => combobox.setContent(null);
	};
</script>

{#if snapshot.open || !unmountOnHide}
	<!-- A closed list that stays mounted is hidden, like Ariakit, so queries and screen readers skip it. -->
	<div
		{@attach setPositioner}
		popover="manual"
		hidden={!snapshot.open}
		class="np-ComboboxPositioner"
		data-side={side}
		data-align={align}
		data-same-width={sameWidth ? "" : undefined}
		style:--np-ComboboxPositioner-anchor={combobox.anchorName}
		style:--np-ComboboxPositioner-gutter="{gutter}px"
		style:--np-ComboboxPositioner-overflow-padding="{overflowPadding}px"
		style:--np-ComboboxPositioner-position-area={placement_position_area(snapshot.placement)}
		style:--np-ComboboxPositioner-position-try-fallbacks={placement_position_try_fallbacks(snapshot.placement)}
	>
		<div
			role={snapshot.list ? "dialog" : "listbox"}
			{...rest}
			{@attach setContent}
			id={id ?? generatedId}
			class={["np-Combobox", className]}
			data-side={side}
			data-align={align}
			data-open={snapshot.open ? "" : undefined}
			onpointermove={(event) => {
				onpointermove?.(event);
				combobox.handlePointerMove(event);
			}}
			onpointerleave={(event) => {
				onpointerleave?.(event);
				if (blurOnHoverEnd) combobox.handlePointerLeave(event);
			}}
			onmousedown={(event) => {
				onmousedown?.(event);
				combobox.handleListMouseDown(event);
			}}
		>
			{@render children?.()}
		</div>
	</div>
{/if}
