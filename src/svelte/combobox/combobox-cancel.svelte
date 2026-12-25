<!--
@component
A button that clears the input, keeps the list open, and keeps focus in the input, like Ariakit's
`ComboboxCancel`. It is out of the Tab order and its `aria-controls` names the input, so a click on it does
not count as outside.
-->
<script lang="ts">
	import { createAttachmentKey, type Attachment } from "svelte/attachments";
	import type { HTMLAttributes } from "svelte/elements";
	import { combobox_context_get } from "./combobox-context.ts";
	import type { ComboboxCancelProps } from "./combobox-types.ts";

	const { render, children, onclick, onmousedown, ...rest }: ComboboxCancelProps = $props();
	const combobox = combobox_context_get("ComboboxCancel");

	const register: Attachment<HTMLElement> = (node) => {
		combobox.registerCancel(node, true);
		return () => combobox.registerCancel(node, false);
	};

	const attachments = { [createAttachmentKey()]: register };
	const cancelProps = $derived<HTMLAttributes<HTMLElement>>({
		"aria-label": "Clear input",
		tabindex: -1,
		...rest,
		onclick: (event) => {
			onclick?.(event);
			if (!event.defaultPrevented) combobox.clear();
		},
		onmousedown: (event) => {
			onmousedown?.(event);
			// A press must not move focus out of the input.
			event.preventDefault();
		},
		...attachments,
	});
</script>

{#if render}
	{@render render(cancelProps)}
{:else}
	<button type="button" {...cancelProps}>{@render children?.()}</button>
{/if}
