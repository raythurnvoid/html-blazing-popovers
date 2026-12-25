<!--
@component
The popup. Without a `SelectSearch` inside, it is the `role="listbox"` and keeps DOM focus. With one, it
is a `role="dialog"` around the search input and a `SelectList`. It shows in the browser top layer and CSS
anchor positioning places it, so opening it does no JavaScript layout work.

`class`, `style`, and the other div props go to the content element. A wrapper element
(`np-SelectPositioner`) holds the position and the gap.
-->
<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import {
		placement_align,
		placement_position_area,
		placement_position_try_fallbacks,
		placement_side,
	} from "../../layer/placement.ts";
	import "../../select/select.css";
	import { snapshot_reader } from "../svelte-utils.ts";
	import { select_context_get } from "./select-context.ts";
	import type { SelectPopoverProps } from "./select-types.ts";

	const {
		id,
		class: className,
		children,
		gutter = 0,
		sameWidth = false,
		overflowPadding = 8,
		unmountOnHide = false,
		autoFocusOnShow = true,
		anchorRect = null,
		onkeydown,
		onkeyup,
		onpointermove,
		onpointerleave,
		onmousedown,
		...rest
	}: SelectPopoverProps = $props();
	const generatedId = $props.id();
	const select = select_context_get("SelectPopover");
	// Only this component updates when the list opens or closes, or when a search input comes or goes.
	const readSnapshot = snapshot_reader(select);
	const snapshot = $derived(readSnapshot());
	const side = $derived(placement_side(snapshot.placement));
	const align = $derived(placement_align(snapshot.placement));

	const setPositioner: Attachment<HTMLDivElement> = (node) => {
		select.setPositioner(node);
		return () => select.setPositioner(null);
	};

	const setContent: Attachment<HTMLDivElement> = (node) => {
		select.setContent(node);
		return () => select.setContent(null);
	};

	$effect(() => select.configurePopover({ autoFocusOnShow, anchorRect }));
</script>

{#if snapshot.open || !unmountOnHide}
	<!-- A closed list that stays mounted is hidden, like Ariakit, so queries and screen readers skip it. -->
	<div
		{@attach setPositioner}
		popover="manual"
		hidden={!snapshot.open}
		class="np-SelectPositioner"
		data-side={side}
		data-align={align}
		data-same-width={sameWidth ? "" : undefined}
		style:--np-SelectPositioner-anchor={select.anchorName}
		style:--np-SelectPositioner-gutter="{gutter}px"
		style:--np-SelectPositioner-overflow-padding="{overflowPadding}px"
		style:--np-SelectPositioner-position-area={placement_position_area(snapshot.placement)}
		style:--np-SelectPositioner-position-try-fallbacks={placement_position_try_fallbacks(snapshot.placement)}
	>
		<!-- tabindex: focus stays on the listbox while the keys move the active option (virtual focus, like
		Ariakit). -->
		<!-- The handlers run after the ones inside the popup. A control that already used a key called
		preventDefault, and the select leaves the key alone. -->
		<div
			role={snapshot.search ? "dialog" : "listbox"}
			{...rest}
			{@attach setContent}
			id={id ?? generatedId}
			tabindex="-1"
			class={["np-Select", className]}
			data-side={side}
			data-align={align}
			data-open={snapshot.open ? "" : undefined}
			onkeydown={(event) => {
				onkeydown?.(event);
				select.handleContentKeyDown(event);
				select.handlePopupKeyDown(event);
			}}
			onkeyup={(event) => {
				onkeyup?.(event);
				select.handleContentKeyUp(event);
			}}
			onpointermove={(event) => {
				onpointermove?.(event);
				select.handlePointerMove(event);
			}}
			onpointerleave={(event) => {
				onpointerleave?.(event);
				select.handlePointerLeave(event);
			}}
			onmousedown={(event) => {
				onmousedown?.(event);
				select.handleMouseDown(event);
			}}
		>
			{@render children?.()}
		</div>
	</div>
{/if}
