<!--
@component
One `role="option"`. Hover and the keys only mark it (`data-active-item`), so they do not update it. Enter
picks the active option by calling `click()` on it.
-->
<script lang="ts">
	import { createAttachmentKey, type Attachment } from "svelte/attachments";
	import type { HTMLAttributes } from "svelte/elements";
	import { combobox_item_click } from "../../combobox/combobox-events.ts";
	import { combobox_context_get } from "./combobox-context.ts";
	import type { ComboboxItemProps } from "./combobox-types.ts";

	const {
		render,
		value,
		disabled = false,
		setValueOnClick = true,
		hideOnClick,
		id,
		children,
		onclick,
		onclickcapture,
		...rest
	}: ComboboxItemProps = $props();
	const combobox = combobox_context_get("ComboboxItem");
	const generatedId = $props.id();

	const register: Attachment<HTMLElement> = (node) => () => combobox.unregisterItem(node);

	const attachments = { [createAttachmentKey()]: register };
	const itemProps = $derived<HTMLAttributes<HTMLElement>>({
		role: "option",
		...rest,
		id: id ?? generatedId,
		tabindex: -1,
		"aria-disabled": disabled || undefined,
		onclickcapture: (event) => {
			onclickcapture?.(event);
			// Like Ariakit's Focusable: a disabled option stops the click before any onclick runs.
			if (!disabled) return;
			event.preventDefault();
			event.stopPropagation();
		},
		onclick: (event) => {
			onclick?.(event);
			combobox_item_click(combobox, event, { value, setValueOnClick, hideOnClick });
		},
		...attachments,
	});
</script>

{#if render}
	{@render render(itemProps)}
{:else}
	<div {...itemProps}>{@render children?.()}</div>
{/if}
