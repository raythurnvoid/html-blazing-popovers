<!--
@component
The element that shows the tooltip on hover and on keyboard focus.
Hover and focus do not update it. Like Ariakit, it does not add the tooltip to its `aria-describedby`.
-->
<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import { createAttachmentKey } from "svelte/attachments";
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

	// These are props and not listeners from an attachment: Svelte delegates some events to the root, and
	// a listener on the element would run before the caller's handler and miss its preventDefault.
	const handlers = Object.fromEntries(
		TOOLTIP_ANCHOR_EVENTS.map((name) => [
			`on${name}`,
			(event: Event) => {
				(rest[`on${name}`] as ((event: Event) => void) | null | undefined)?.(event);
				handleAnchorEvent(event, {
					focusable,
					disabled,
					showOnHover: () => (typeof showOnHover === "function" ? showOnHover(event as PointerEvent) : showOnHover),
					showOnFocus: () => (typeof showOnFocus === "function" ? showOnFocus() : showOnFocus),
				});
			},
		]),
	);

	const register: Attachment<HTMLElement> = (node) => {
		tooltip.registerAnchor(node, null);
		return () => tooltip.registerAnchor(null, node);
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
	const anchorProps = $derived({
		...rest,
		...handlers,
		...(disabled && { "aria-disabled": true, tabindex: undefined }),
		...attachments,
	});
</script>

{#if render}
	{@render render(anchorProps)}
{:else}
	<div {...anchorProps}>{@render children?.()}</div>
{/if}
