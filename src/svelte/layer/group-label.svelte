<!--
@component
The visible label of a group. It is hidden from assistive technology, because the group already takes its
text as its name, like Ariakit.
-->
<script lang="ts">
	import { getContext, type Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import { LAYER_GROUP_CONTEXT, type LayerGroupContext } from "./group-context.ts";

	const { id, children, ...rest }: HTMLAttributes<HTMLDivElement> & { children?: Snippet } = $props();
	const setGroupLabelId = getContext<LayerGroupContext | undefined>(LAYER_GROUP_CONTEXT);
	const generatedId = $props.id();
	const labelId = $derived(id ?? generatedId);

	$effect(() => {
		setGroupLabelId?.(labelId);
		return () => setGroupLabelId?.(null);
	});
</script>

<div aria-hidden="true" {...rest} id={labelId}>{@render children?.()}</div>
