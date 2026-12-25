<!--
@component
The popover content, a dialog. It is not modal by default. It shows in the browser top layer and CSS anchor
positioning places it, so opening it does no JavaScript layout work.

`class`, `style`, and the other div props go to the content element. A wrapper element
(`np-PopoverPositioner`) holds the position and the gap.
-->
<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import {
		placement_align,
		placement_position_area,
		placement_position_try_fallbacks,
		placement_side,
	} from "../../layer/placement.ts";
	import "../../popover/popover.css";
	import "../../layer/backdrop.css";
	import "../../layer/slide.css";
	import { snapshot_reader } from "../svelte-utils.ts";
	import { popover_context_get } from "./popover-context.ts";
	import type { PopoverProps } from "./popover-types.ts";

	const {
		id,
		class: className,
		children,
		gutter = 0,
		overflowPadding = 8,
		slide = false,
		modal = false,
		hideOnEscape = true,
		getAnchorRect,
		unmountOnHide = false,
		onkeydown,
		...rest
	}: PopoverProps = $props();
	const generatedId = $props.id();
	const popover = popover_context_get("Popover");
	// Only this component updates when the popover opens or closes.
	const readSnapshot = snapshot_reader(popover);
	const snapshot = $derived(readSnapshot());
	const side = $derived(placement_side(snapshot.placement));
	const align = $derived(placement_align(snapshot.placement));

	const setPositioner: Attachment<HTMLDivElement> = (node) => {
		popover.setPositioner(node);
		return () => popover.setPositioner(null);
	};

	const setContent: Attachment<HTMLDivElement> = (node) => {
		popover.setContent(node);
		return () => popover.setContent(null);
	};

	$effect(() => {
		// While open, configureContent() calls getAnchorRect(). It is not untracked, and the open state is read
		// here, so the popover moves when a state that getAnchorRect() reads changes.
		void snapshot.open;
		popover.configureContent({ modal, hideOnEscape, getAnchorRect });
	});
</script>

{#snippet guard(to: "first" | "last")}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<span class="np-PopoverGuard" aria-hidden="true" tabindex="0" onfocus={() => popover.focusEdge(to)}></span>
{/snippet}

{#if snapshot.open || !unmountOnHide}
	<div
		{@attach setPositioner}
		popover="manual"
		class={["np-PopoverPositioner", slide && align !== "center" && "np-Slide"]}
		data-side={side}
		data-align={align}
		style:--np-PopoverPositioner-anchor={popover.anchorName}
		style:--np-PopoverPositioner-gutter="{gutter}px"
		style:--np-PopoverPositioner-overflow-padding="{overflowPadding}px"
		style:--np-PopoverPositioner-position-area={placement_position_area(snapshot.placement)}
		style:--np-PopoverPositioner-position-try-fallbacks={placement_position_try_fallbacks(snapshot.placement)}
		style:--np-Slide-padding="{overflowPadding}px"
	>
		{#if modal}
			<div
				class="np-Backdrop"
				aria-hidden="true"
				onmousedown={(event) => {
					// The press must not take the focus away again.
					event.preventDefault();
					popover.request(false, "toggle");
				}}
			></div>
			{@render guard("last")}
		{/if}
		<!-- tabindex: the content takes focus when it has nothing focusable inside, like an Ariakit dialog. -->
		<div
			aria-modal={modal || undefined}
			{...rest}
			{@attach setContent}
			id={id ?? generatedId}
			role="dialog"
			tabindex="-1"
			class={["np-Popover", className]}
			data-side={side}
			data-align={align}
			data-open={snapshot.open ? "" : undefined}
			onkeydown={(event) => {
				onkeydown?.(event);
				popover.handleKeyDown(event);
			}}
		>
			{@render children?.()}
		</div>
		{#if modal}
			{@render guard("first")}
		{/if}
	</div>
{/if}
