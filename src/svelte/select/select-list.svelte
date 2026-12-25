<!--
@component
The `role="listbox"` of a select that has a `SelectSearch`. Without a search input, the popup itself is
the listbox and this part is not needed.
-->
<script lang="ts">
	import type { Attachment } from "svelte/attachments";
	import { select_context_get } from "./select-context.ts";
	import type { SelectListProps } from "./select-types.ts";

	const { id, children, ...rest }: SelectListProps = $props();
	const select = select_context_get("SelectList");
	const generatedId = $props.id();

	const register: Attachment<HTMLDivElement> = (node) => {
		select.registerList(node);
		return () => select.registerList(null);
	};
</script>

<div role="listbox" {...rest} {@attach register} id={id ?? generatedId}>{@render children?.()}</div>
