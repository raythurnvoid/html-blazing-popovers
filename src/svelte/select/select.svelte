<!--
@component
The trigger, a `role="combobox"` that is not editable (the WAI-ARIA select-only combobox). It gets
`aria-haspopup`, `aria-expanded`, and `aria-controls`, like Ariakit. Opening and closing do not update
it. A click, Enter, or Space toggles the list. The arrow key toward the list opens it.
-->
<script lang="ts">
	import { createAttachmentKey, type Attachment } from "svelte/attachments";
	import type { HTMLAttributes } from "svelte/elements";
	import { select_trigger_click, select_trigger_key_down } from "../../select/select-events.ts";
	import { tab_stop_attach } from "../svelte-utils.ts";
	import { select_context_get } from "./select-context.ts";
	import type { SelectProps } from "./select-types.ts";

	const { id, render, typeahead = true, children, onclick, onkeydown, ...rest }: SelectProps = $props();
	const select = select_context_get("Select");
	const generatedId = $props.id();

	const register: Attachment<HTMLElement> = (node) => {
		select.registerTrigger(node, null);
		return () => select.registerTrigger(null, node);
	};

	// Safari does not focus a button on click. The tabindex makes it take focus, so focus restore and
	// the outside rules see the trigger as the focused element, like Ariakit.
	const attachments = { [createAttachmentKey()]: register, [createAttachmentKey()]: tab_stop_attach };
	const selectProps = $derived<HTMLAttributes<HTMLElement>>({
		role: "combobox",
		"aria-autocomplete": "none",
		...rest,
		id: id ?? generatedId,
		onclick: (event) => {
			onclick?.(event);
			select_trigger_click(select, event);
		},
		onkeydown: (event) => {
			onkeydown?.(event);
			select_trigger_key_down(select, event, { nativeEvent: event, typeahead });
		},
		...attachments,
	});
</script>

{#if render}
	{@render render(selectProps)}
{:else}
	<button type="button" {...selectProps}>{@render children?.()}</button>
{/if}
