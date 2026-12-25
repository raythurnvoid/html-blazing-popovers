<!--
@component
Owns one popover. Put one `PopoverDisclosure` and one `Popover` inside it. A popover with `getAnchorRect`
needs no disclosure.

```svelte
<PopoverProvider placement="bottom-start">
	<PopoverDisclosure>Filters</PopoverDisclosure>
	<Popover gutter={4}>
		<label>Name <input /></label>
		<PopoverDismiss />
	</Popover>
</PopoverProvider>
```
-->
<script lang="ts">
	import { setContext, untrack } from "svelte";
	import { createPopover } from "../../popover/popover-controller.ts";
	import { POPOVER_CONTEXT } from "./popover-context.ts";
	import type { PopoverProviderProps } from "./popover-types.ts";

	const { children, placement = "bottom", open, setOpen }: PopoverProviderProps = $props();
	const options = $derived({ placement, open, setOpen });
	const popover = createPopover(untrack(() => options));
	setContext(POPOVER_CONTEXT, popover);

	$effect(() => {
		const next = options;
		// configure() moves focus, and that can call the setOpen of another layer. What those read must not
		// run this effect again.
		untrack(() => popover.configure(next));
	});

	$effect(() => () => popover.destroy({ focus: true }));
</script>

{@render children?.()}
