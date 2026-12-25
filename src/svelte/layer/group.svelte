<!--
@component
A `role="group"` of items in a menu. A `MenuGroupLabel` inside it names it.
-->
<script lang="ts">
	import { setContext, type Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { LAYER_GROUP_CONTEXT, type LayerGroupContext } from "./group-context.ts";

	const { children, ...rest }: HTMLAttributes<HTMLDivElement> & { children?: Snippet } = $props();
	let labelId = $state<string | null>(null);
	setContext<LayerGroupContext>(LAYER_GROUP_CONTEXT, (id) => (labelId = id));
</script>

<div role="group" aria-labelledby={labelId ?? undefined} {...rest}>{@render children?.()}</div>
