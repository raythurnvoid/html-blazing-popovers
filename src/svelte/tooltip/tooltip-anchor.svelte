<!--
@component
The element that shows the tooltip on hover and on keyboard focus.
Hover and focus do not update it. Like Ariakit, it does not add the tooltip to its `aria-describedby`.
-->
<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import { createAttachmentKey } from "svelte/attachments";
	import type { HTMLAttributes } from "svelte/elements";
	import { on } from "svelte/events";
	import { focus_is_natively_tabbable, focus_needs_safari_tab_index } from "../../layer/focus.ts";
	import { createTooltipAnchor, TOOLTIP_ANCHOR_EVENTS } from "../../tooltip/tooltip-anchor.ts";
	import { tooltip_context_get } from "./tooltip-context.ts";
	import type { TooltipAnchorProps } from "./tooltip-types.ts";

	const {
		render,
		focusable = true,
		disabled = false,
		showOnHover = true,
		showOnFocus = true,
		children,
		...rest
	}: TooltipAnchorProps = $props();
	const tooltip = tooltip_context_get("TooltipAnchor");
	const handleAnchorEvent = createTooltipAnchor(tooltip);

	// Only the key handler is a prop. It must also see the preventDefault of a parent, and Svelte runs the
	// key handlers of all elements later, at the root. The other events need real listeners: Svelte
	// does not run its own pointer handlers on a disabled button when the pointer is on a child of it.
	const LISTENED_EVENTS = TOOLTIP_ANCHOR_EVENTS.filter((name) => name !== "keydown");

	// The caller's handler runs first, so its preventDefault can stop the tooltip.
	const handleEvent = (event: Event) => {
		const name = event.type as (typeof TOOLTIP_ANCHOR_EVENTS)[number];
		(rest[`on${name}`] as ((event: Event) => void) | null | undefined)?.call(event.currentTarget, event);
		handleAnchorEvent(event, {
			focusable,
			disabled,
			showOnHover: () => (typeof showOnHover === "function" ? showOnHover(event as PointerEvent) : showOnHover),
			showOnFocus: () => (typeof showOnFocus === "function" ? showOnFocus() : showOnFocus),
		});
	};

	const register: Attachment<HTMLElement> = (node) => {
		const removes = LISTENED_EVENTS.map((name) => on(node, name, handleEvent));
		tooltip.registerAnchor(node, null);

		return () => {
			for (const remove of removes) remove();
			tooltip.registerAnchor(null, node);
		};
	};

	/**
	 * Add an attribute that the element does not have, and take it back on cleanup.
	 */
	function add_attribute(args: { node: HTMLElement; name: string; value: string }) {
		const { node, name, value } = args;

		if (node.hasAttribute(name)) return;
		node.setAttribute(name, value);
		return () => node.removeAttribute(name);
	}

	// Match Ariakit's Focusable. The rules depend on the tag, and only the element itself knows its tag.
	const setTabStop: Attachment<HTMLElement> = (node) => {
		if (disabled) {
			// A link cannot be disabled, so it leaves the tab order.
			if (node.tagName === "A") return add_attribute({ node, name: "tabindex", value: "-1" });
			if ("disabled" in node) return add_attribute({ node, name: "disabled", value: "" });
			return;
		}
		if (focusable && (!focus_is_natively_tabbable(node) || focus_needs_safari_tab_index(node)))
			return add_attribute({ node, name: "tabindex", value: "0" });
	};

	const attachments = { [createAttachmentKey()]: register, [createAttachmentKey()]: setTabStop };
	const anchorProps = $derived.by(() => {
		const merged: HTMLAttributes<HTMLElement> = {
			...rest,
			onkeydown: handleEvent,
			...(disabled && { "aria-disabled": true, tabindex: undefined }),
			...attachments,
		};
		// `handleEvent` calls these.
		for (const name of LISTENED_EVENTS) delete merged[`on${name}`];
		return merged;
	});
</script>

{#if render}
	{@render render(anchorProps)}
{:else}
	<div {...anchorProps}>{@render children?.()}</div>
{/if}
