<!--
@component
Owns one editable combobox. Put one `Combobox` (the input) and one `ComboboxPopover` or inline
`ComboboxList` inside it. The caller filters the options from the text.

```svelte
<ComboboxProvider value={text} setValue={(value) => (text = value)}>
	<Combobox aria-label="Fruit" />
	<ComboboxPopover gutter={4}>
		{#each fruits.filter((fruit) => fruit.includes(text)) as fruit (fruit)}
			<ComboboxItem value={fruit}>{fruit}</ComboboxItem>
		{/each}
	</ComboboxPopover>
</ComboboxProvider>
```
-->
<script lang="ts">
	import { setContext, untrack } from "svelte";
	import { createCombobox } from "../../combobox/combobox-controller.ts";
	import { COMBOBOX_CONTEXT, COMBOBOX_TEXT_CONTEXT, type ComboboxTextContext } from "./combobox-context.ts";
	import type { ComboboxProviderProps } from "./combobox-types.ts";

	const {
		children,
		value,
		defaultValue = "",
		setValue,
		open,
		setOpen,
		placement = "bottom-start",
		compositeElementInFocusOrder = true,
	}: ComboboxProviderProps = $props();
	const options = $derived({ placement, compositeElementInFocusOrder, value, setValue, open, setOpen });
	const combobox = createCombobox(untrack(() => options));
	setContext(COMBOBOX_CONTEXT, combobox);
	setContext<ComboboxTextContext>(COMBOBOX_TEXT_CONTEXT, {
		get value() {
			return value;
		},
		get defaultValue() {
			return defaultValue;
		},
	});

	$effect(() => {
		const next = options;
		// configure() moves focus, and that can call the setOpen of another layer. What those read must not
		// run this effect again.
		untrack(() => combobox.configure(next));
	});

	$effect(() => () => combobox.destroy());
</script>

{@render children?.()}
