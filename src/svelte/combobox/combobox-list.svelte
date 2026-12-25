<!--
@component
The `role="listbox"`. Inside a `ComboboxPopover` it lets the popup hold other content too. Without a
popover, it is an inline list: keep the provider's `open` true, and the keys and the pointer work the same
way.
-->
<script lang="ts">
	import { getContext } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import { COMBOBOX_IN_POPOVER_CONTEXT, combobox_context_get } from "./combobox-context.ts";
	import type { ComboboxListProps } from "./combobox-types.ts";

	const {
		id,
		class: className,
		children,
		onpointermove,
		onpointerleave,
		onmousedown,
		...rest
	}: ComboboxListProps = $props();
	const combobox = combobox_context_get("ComboboxList");
	const generatedId = $props.id();
	const inPopover = getContext<true | undefined>(COMBOBOX_IN_POPOVER_CONTEXT);

	const register: Attachment<HTMLDivElement> = (node) => {
		combobox.registerList(node);
		return () => combobox.registerList(null);
	};
</script>

<div
	role="listbox"
	{...rest}
	{@attach register}
	id={id ?? generatedId}
	class={["np-ComboboxList", className]}
	onpointermove={(event) => {
		onpointermove?.(event);
		if (!inPopover) combobox.handlePointerMove(event);
	}}
	onpointerleave={(event) => {
		onpointerleave?.(event);
		if (!inPopover) combobox.handlePointerLeave(event);
	}}
	onmousedown={(event) => {
		onmousedown?.(event);
		if (!inPopover) combobox.handleListMouseDown(event);
	}}
>
	{@render children?.()}
</div>
