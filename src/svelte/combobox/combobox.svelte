<!--
@component
The input, a `role="combobox"` with `aria-autocomplete="list"`. DOM focus stays here while the arrow keys
move the active option (`aria-activedescendant`), and Enter picks it. The controller writes
`aria-expanded`, `aria-haspopup`, and `aria-controls`, so the input updates only when its text changes.
They point at the popover as a `dialog` when it contains a `ComboboxList`, like Ariakit, and at the listbox
otherwise.
-->
<script lang="ts">
	import { getContext, untrack } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import { COMBOBOX_TEXT_CONTEXT, combobox_context_get, type ComboboxTextContext } from "./combobox-context.ts";
	import type { ComboboxProps } from "./combobox-types.ts";

	const {
		id,
		showOnChange = true,
		showOnClick = true,
		showOnKeyPress = true,
		autoSelect = false,
		oninput,
		onkeydown,
		onkeydowncapture,
		onmousedown,
		oncompositionend,
		...rest
	}: ComboboxProps = $props();
	const combobox = combobox_context_get("Combobox");
	const text = getContext<ComboboxTextContext>(COMBOBOX_TEXT_CONTEXT);
	const generatedId = $props.id();
	const settings = $derived({ showOnChange, showOnClick, showOnKeyPress, autoSelect });
	let input: HTMLInputElement | null = null;

	const register: Attachment<HTMLInputElement> = (node) => {
		input = node;
		combobox.registerInput(
			node,
			untrack(() => settings),
		);
		return () => {
			input = null;
			combobox.registerInput(
				null,
				untrack(() => settings),
			);
		};
	};

	$effect(() => {
		if (input) combobox.registerInput(input, settings);
	});

	function change(target: HTMLInputElement, composing: boolean) {
		combobox.inputChanged(target.value, composing);
		// The caller can refuse or change the text. Svelte writes it only when the state changed, so a refused
		// text would stay in the input.
		if (text.value !== undefined && target.value !== text.value) target.value = text.value;
	}
</script>

<!-- The app's capture handler runs first, so it can use a key before Enter picks an option. -->
<input
	role="combobox"
	aria-autocomplete="list"
	autocomplete="off"
	{...rest}
	{...text.value !== undefined ? { value: text.value } : { defaultValue: text.defaultValue }}
	{@attach register}
	id={id ?? generatedId}
	onkeydowncapture={(event) => {
		onkeydowncapture?.(event);
		combobox.handleInputKeyDownCapture(event);
	}}
	onkeydown={(event) => {
		onkeydown?.(event);
		combobox.handleInputKeyDown(event);
	}}
	oninput={(event) => {
		oninput?.(event);
		change(event.currentTarget, (event as Event as InputEvent).isComposing);
	}}
	oncompositionend={(event) => {
		oncompositionend?.(event);
		change(event.currentTarget, false);
	}}
	onmousedown={(event) => {
		onmousedown?.(event);
		if (!event.defaultPrevented) combobox.handleInputMouseDown(event);
	}}
/>
