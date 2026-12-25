<!--
@component
The menu, a `role="menu"` list. It shows in the browser top layer and CSS anchor positioning places
it, so opening it does no JavaScript layout work. A submenu stays a DOM child of its parent menu.

`class`, `style`, and the other div props go to the menu element. A wrapper element
(`np-MenuPositioner`) holds the position and the gap.
-->
<script lang="ts">
	import { setContext } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import {
		placement_align,
		placement_position_area,
		placement_position_try_fallbacks,
		placement_side,
	} from "../../layer/placement.ts";
	import "../../menu/menu.css";
	import "../../layer/backdrop.css";
	import "../../layer/slide.css";
	import { snapshot_reader } from "../svelte-utils.ts";
	import { MENU_LEVEL_CONTEXT, menu_context_get } from "./menu-context.ts";
	import type { MenuProps } from "./menu-types.ts";

	const {
		id,
		class: className,
		children,
		gutter = 0,
		shift = 0,
		overflowPadding = 8,
		slide = false,
		modal = false,
		getAnchorRect,
		unmountOnHide = false,
		onkeydown,
		onkeyup,
		onpointermove,
		onpointerleave,
		onmousedown,
		oncontextmenu,
		onclick,
		onscrollcapture,
		...rest
	}: MenuProps = $props();
	const generatedId = $props.id();
	const menu = menu_context_get("Menu");
	setContext(MENU_LEVEL_CONTEXT, menu);
	// Only this component updates when the menu opens or closes.
	const readSnapshot = snapshot_reader(menu);
	const snapshot = $derived(readSnapshot());
	const side = $derived(placement_side(snapshot.placement));
	const align = $derived(placement_align(snapshot.placement));

	const setPositioner: Attachment<HTMLDivElement> = (node) => {
		menu.setPositioner(node);
		return () => menu.setPositioner(null);
	};

	const setContent: Attachment<HTMLDivElement> = (node) => {
		menu.setContent(node);
		return () => menu.setContent(null);
	};

	$effect(() => {
		// While open, configureContent() calls getAnchorRect(). It is not untracked, and the open state is read
		// here, so the menu moves when a state that getAnchorRect() reads changes.
		void snapshot.open;
		menu.configureContent({ modal, getAnchorRect });
	});
</script>

{#if snapshot.open || !unmountOnHide}
	<div
		{@attach setPositioner}
		popover="manual"
		class={["np-MenuPositioner", slide && align !== "center" && "np-Slide"]}
		data-side={side}
		data-align={align}
		style:--np-MenuPositioner-anchor={menu.anchorName}
		style:--np-MenuPositioner-gutter="{gutter}px"
		style:--np-MenuPositioner-shift="{shift}px"
		style:--np-MenuPositioner-overflow-padding="{overflowPadding}px"
		style:--np-MenuPositioner-position-area={placement_position_area(snapshot.placement)}
		style:--np-MenuPositioner-position-try-fallbacks={placement_position_try_fallbacks(snapshot.placement)}
		style:--np-Slide-padding="{overflowPadding}px"
	>
		{#if modal && !menu.isSubmenu}
			<div
				class="np-Backdrop"
				aria-hidden="true"
				onmousedown={(event) => {
					// The press must not take the focus away again.
					event.preventDefault();
					menu.request(false, "toggle");
				}}
			></div>
		{/if}
		<!-- ARIA has no value for both directions. -->
		<!-- tabindex: focus stays on the menu, and the active item is only marked (virtual focus, like Ariakit),
		unless `virtualFocus` is false. -->
		<!-- The handlers run after the ones inside the menu. A control that already used a key called
		preventDefault, and the menu leaves the key alone. -->
		<div
			role="menu"
			aria-orientation={snapshot.orientation === "vertical" ? "vertical" : undefined}
			{...rest}
			{@attach setContent}
			id={id ?? generatedId}
			tabindex="-1"
			class={["np-Menu", className]}
			data-side={side}
			data-align={align}
			data-open={snapshot.open ? "" : undefined}
			onkeydown={(event) => {
				onkeydown?.(event);
				menu.handleKeyDown(event);
			}}
			onkeyup={(event) => {
				onkeyup?.(event);
				menu.handleKeyUp(event);
			}}
			onpointermove={(event) => {
				onpointermove?.(event);
				menu.handlePointerMove(event);
			}}
			onpointerleave={(event) => {
				onpointerleave?.(event);
				menu.handlePointerLeave(event);
			}}
			onmousedown={(event) => {
				onmousedown?.(event);
				menu.handleMouseDown(event);
			}}
			oncontextmenu={(event) => {
				oncontextmenu?.(event);
				menu.handleContextMenu(event);
			}}
			onclick={(event) => {
				onclick?.(event);
				menu.handleClick(event);
			}}
			onscrollcapture={(event) => {
				onscrollcapture?.(event);
				menu.handleScroll(event);
			}}
		>
			{@render children?.()}
		</div>
	</div>
{/if}
