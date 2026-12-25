<!--
@component
One `role="option"`. The controller writes `aria-selected` and `data-active-item`, so a key, a hover, or a
value change does not update it. Enter and Space pick the active option by calling `click()` on it, so
`event.target` is the option itself.

`SelectItem.useActive(() => value)` says whether the option with `value` is the active option.
-->
<script lang="ts">
	import { untrack } from "svelte";
	import { createAttachmentKey, type Attachment } from "svelte/attachments";
	import type { HTMLAttributes } from "svelte/elements";
	import { select_item_click } from "../../select/select-events.ts";
	import { select_context_get } from "./select-context.ts";
	import type { SelectItemProps } from "./select-types.ts";

	const {
		render,
		value,
		disabled = false,
		accessibleWhenDisabled = false,
		setValueOnClick = true,
		hideOnClick,
		id,
		children,
		onclick,
		onclickcapture,
		...rest
	}: SelectItemProps = $props();
	const select = select_context_get("SelectItem");
	const generatedId = $props.id();
	let item: HTMLElement | null = null;

	const register: Attachment<HTMLElement> = (node) => {
		item = node;
		select.registerItem(
			node,
			untrack(() => value),
		);
		return () => {
			item = null;
			select.unregisterItem(node);
		};
	};

	// A new value on the same element registers again.
	$effect(() => {
		if (item) select.registerItem(item, value);
	});

	const attachments = { [createAttachmentKey()]: register };
	const itemProps = $derived<HTMLAttributes<HTMLElement>>({
		role: "option",
		...rest,
		id: id ?? generatedId,
		tabindex: -1,
		"aria-disabled": disabled || undefined,
		// The controller reads this from the DOM: `list_enabled` keeps the option for the keys.
		"data-accessible-when-disabled": (disabled && accessibleWhenDisabled) || undefined,
		onclickcapture: (event) => {
			onclickcapture?.(event);
			// Like Ariakit's Focusable: a disabled option stops the click before any onclick runs.
			if (!disabled) return;
			event.preventDefault();
			event.stopPropagation();
		},
		onclick: (event) => {
			onclick?.(event);
			select_item_click(select, event, { value, setValueOnClick, hideOnClick });
		},
		...attachments,
	});
</script>

{#if render}
	{@render render(itemProps)}
{:else}
	<div {...itemProps}>{@render children?.()}</div>
{/if}
