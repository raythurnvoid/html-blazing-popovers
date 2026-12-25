<!--
@component
The visible label of the input. It points at the input with `for`, like Ariakit's `ComboboxLabel`.
-->
<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import { combobox_context_get } from "./combobox-context.ts";
	import type { ComboboxLabelProps } from "./combobox-types.ts";

	const { id, children, ...rest }: ComboboxLabelProps = $props();
	const combobox = combobox_context_get("ComboboxLabel");
	const generatedId = $props.id();

	const register: Attachment<HTMLLabelElement> = (node) => {
		combobox.registerLabel(node);
		return () => combobox.registerLabel(null);
	};
</script>

<label {...rest} {@attach register} id={id ?? generatedId}>{@render children?.()}</label>
