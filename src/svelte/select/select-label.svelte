<!--
@component
The visible label of the select. It names the trigger (when the trigger has no `aria-label`) and the
listbox, and a click on it focuses the trigger, like Ariakit's `SelectLabel`.
-->
<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import { select_context_get } from "./select-context.ts";
	import type { SelectLabelProps } from "./select-types.ts";

	const { id, children, onclick, ...rest }: SelectLabelProps = $props();
	const select = select_context_get("SelectLabel");
	const generatedId = $props.id();

	const register: Attachment<HTMLDivElement> = (node) => {
		select.registerLabel(node);
		return () => select.registerLabel(null);
	};
</script>

<!-- The keys work on the trigger. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	{...rest}
	{@attach register}
	id={id ?? generatedId}
	onclick={(event) => {
		onclick?.(event);
		if (!event.defaultPrevented) select.focusTrigger();
	}}
>
	{@render children?.()}
</div>
