<!--
@component
Owns one select. Put one `Select` (the trigger) and one `SelectPopover` inside it, and optionally a
`SelectLabel`. The select never picks an option by itself: with no value, no option is chosen.

```svelte
<SelectProvider value={mode} setValue={(value) => (mode = value)}>
	<SelectLabel>Mode</SelectLabel>
	<Select>{mode}</Select>
	<SelectPopover gutter={4}>
		<SelectItem value="agent">Agent</SelectItem>
		<SelectItem value="ask">Ask</SelectItem>
	</SelectPopover>
</SelectProvider>
```
-->
<script lang="ts" generics="V extends SelectValue">
	import { setContext, untrack } from "svelte";
	import { createSelect, type SelectOptions, type SelectValue } from "../../select/select-controller.ts";
	import { SELECT_CONTEXT } from "./select-context.ts";
	import type { SelectProviderProps } from "./select-types.ts";

	const {
		children,
		value,
		defaultValue,
		setValue,
		open,
		setOpen,
		placement = "bottom-start",
	}: SelectProviderProps<V> = $props();
	const options = $derived({
		placement,
		// A copy: the caller can change the array in place. The parts read it while they attach, and a change of the
		// array itself would attach them again, so the active option would be lost.
		value: $state.snapshot(value) as V | undefined,
		setValue: setValue as SelectOptions["setValue"],
		open,
		setOpen,
	});
	const select = createSelect(...untrack(() => [options, defaultValue ?? ""] as const));
	setContext(SELECT_CONTEXT, select);

	$effect(() => {
		const next = options;
		// configure() moves focus, and that can call the setOpen of another layer. What those read must not
		// run this effect again.
		untrack(() => select.configure(next));
	});

	$effect(() => () => select.destroy());
</script>

{@render children?.()}
