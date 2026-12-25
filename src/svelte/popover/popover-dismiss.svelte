<!--
@component
A button that closes the popover and moves focus back to the disclosure. Without children it
shows Ariakit's X icon, labeled "Dismiss popup".
-->
<script lang="ts">
	import type { MouseEventHandler } from "svelte/elements";
	import { popover_context_get } from "./popover-context.ts";
	import type { PopoverDismissProps } from "./popover-types.ts";

	const { render, children, onclick, ...rest }: PopoverDismissProps = $props();
	const popover = popover_context_get("PopoverDismiss");

	const handleClick: MouseEventHandler<HTMLElement> = (event) => {
		onclick?.(event);
		if (!event.defaultPrevented) popover.request(false, "dismiss");
	};

	const dismissProps = $derived({ ...rest, onclick: handleClick });
</script>

{#if render}
	{@render render(dismissProps)}
{:else}
	<button type="button" {...dismissProps}>
		{#if children}
			{@render children()}
		{:else}
			<!-- Copied from Ariakit's DialogDismiss (MIT, Copyright (c) Diego Haz):
			packages/ariakit-react-components/src/dialog/dialog-dismiss.tsx -->
			<svg
				aria-label="Dismiss popup"
				display="block"
				fill="none"
				stroke="currentColor"
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width={1.5}
				viewBox="0 0 16 16"
				height="1em"
				width="1em"
			>
				<line x1="4" y1="4" x2="12" y2="12" />
				<line x1="4" y1="12" x2="12" y2="4" />
			</svg>
		{/if}
	</button>
{/if}
