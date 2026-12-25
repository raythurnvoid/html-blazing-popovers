<!--
@component
The button that opens and closes the popover on click. It gets `aria-expanded`, `aria-controls`,
and `aria-haspopup="dialog"`, like Ariakit. Opening and closing do not update it.
-->
<script lang="ts">
	import { createAttachmentKey, type Attachment } from "svelte/attachments";
	import type { MouseEventHandler } from "svelte/elements";
	import { tab_stop_attach } from "../svelte-utils.ts";
	import { popover_context_get } from "./popover-context.ts";
	import type { PopoverDisclosureProps } from "./popover-types.ts";

	const { render, children, onclick, ...rest }: PopoverDisclosureProps = $props();
	const popover = popover_context_get("PopoverDisclosure");

	// The caller's handler runs first, so its preventDefault can keep the popover as it is.
	const handleClick: MouseEventHandler<HTMLElement> = (event) => {
		onclick?.(event);
		if (!event.defaultPrevented) popover.request(!popover.getSnapshot().open, "toggle");
	};

	const register: Attachment<HTMLElement> = (node) => {
		popover.registerAnchor(node, null);
		return () => popover.registerAnchor(null, node);
	};

	// Safari does not focus a button on click. The tabindex makes it take focus, so focus restore
	// and the outside rules see the disclosure as the focused element, like Ariakit.
	const attachments = { [createAttachmentKey()]: register, [createAttachmentKey()]: tab_stop_attach };
	const disclosureProps = $derived({
		"aria-haspopup": "dialog",
		...rest,
		onclick: handleClick,
		...attachments,
	} as const);
</script>

{#if render}
	{@render render(disclosureProps)}
{:else}
	<button type="button" {...disclosureProps}>{@render children?.()}</button>
{/if}
