<!--
@component
The element that opens the menu of its `MenuProvider` with a right click, the ContextMenu key, or
Shift+F10. A right click opens the menu at the pointer with no active item. A key opens it at the
focused element inside the trigger, with the first item active. Shift+right click keeps the
browser's own menu. The trigger gets no aria attributes, like Ariakit and React Aria.
-->
<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { menu_trigger_context_menu, menu_trigger_key_down } from "../../menu/menu-events.ts";
	import { menu_context_get } from "./menu-context.ts";
	import type { ContextMenuTriggerProps } from "./menu-types.ts";

	const { render, children, oncontextmenu, onkeydown, ...rest }: ContextMenuTriggerProps = $props();
	const menu = menu_context_get("ContextMenuTrigger");

	const triggerProps = $derived<HTMLAttributes<HTMLElement>>({
		...rest,
		oncontextmenu: (event) => {
			oncontextmenu?.(event);
			menu_trigger_context_menu(menu, event);
		},
		onkeydown: (event) => {
			onkeydown?.(event);
			menu_trigger_key_down(menu, event);
		},
	});

	$effect(() => menu.registerContextTrigger());
</script>

{#if render}
	{@render render(triggerProps)}
{:else}
	<div {...triggerProps}>{@render children?.()}</div>
{/if}
