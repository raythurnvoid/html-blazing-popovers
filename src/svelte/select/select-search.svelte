<!--
@component
A search input inside the select popup (`role="combobox"`, `aria-autocomplete="list"`). DOM focus moves
here when the list opens and stays here: the arrow keys move the active option, and Enter picks it. The
caller filters the options from the input value. An uncontrolled input is cleared when the list closes.
-->
<script lang="ts">
	import { untrack } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import { select_context_get } from "./select-context.ts";
	import type { SelectSearchProps } from "./select-types.ts";

	const { autoSelect = false, onkeydown, oninput, oncompositionend, ...rest }: SelectSearchProps = $props();
	const select = select_context_get("SelectSearch");
	const settings = $derived({ autoSelect, controlled: rest.value !== undefined });
	let input: HTMLInputElement | null = null;

	const register: Attachment<HTMLInputElement> = (node) => {
		input = node;
		select.registerSearch(
			node,
			untrack(() => settings),
		);
		return () => {
			input = null;
			select.registerSearch(
				null,
				untrack(() => settings),
			);
		};
	};

	$effect(() => {
		if (input) select.registerSearch(input, settings);
	});

	function change(target: HTMLInputElement, composing: boolean) {
		// The caller can refuse or change the text, like in `Combobox`.
		if (rest.value !== undefined && target.value !== rest.value) target.value = rest.value;
		select.searchChanged(composing);
	}
</script>

<input
	role="combobox"
	aria-autocomplete="list"
	aria-haspopup="listbox"
	autocomplete="off"
	{...rest}
	{@attach register}
	onkeydown={(event) => {
		onkeydown?.(event);
		select.handleSearchKeyDown(event);
	}}
	oninput={(event) => {
		oninput?.(event);
		change(event.currentTarget, (event as Event as InputEvent).isComposing);
	}}
	oncompositionend={(event) => {
		oncompositionend?.(event);
		change(event.currentTarget, false);
	}}
/>
