<!--
@component
One command of the menu. A click, Enter, or Space (on keyup) runs `onclick` and closes the whole
menu, and focus goes back to the button.
-->
<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { menu_item_click } from "../../menu/menu-events.ts";
	import { menu_level_get } from "./menu-context.ts";
	import type { MenuItemProps } from "./menu-types.ts";

	const {
		render,
		disabled = false,
		accessibleWhenDisabled = false,
		hideOnClick = true,
		id,
		children,
		onclick,
		onclickcapture,
		...rest
	}: MenuItemProps = $props();
	const menu = menu_level_get("MenuItem");
	const generatedId = $props.id();

	const itemProps = $derived<HTMLAttributes<HTMLElement>>({
		role: "menuitem",
		...rest,
		id: id ?? generatedId,
		tabindex: -1,
		"aria-disabled": disabled || undefined,
		// The controller reads this from the DOM: `list_enabled` keeps the item for the keys.
		"data-accessible-when-disabled": (disabled && accessibleWhenDisabled) || undefined,
		onclickcapture: (event) => {
			onclickcapture?.(event);
			// Like Ariakit's Focusable: a disabled item stops the click before any onclick runs.
			if (!disabled) return;
			event.preventDefault();
			event.stopPropagation();
		},
		onclick: (event) => {
			onclick?.(event);
			menu_item_click(menu, event, hideOnClick);
		},
	});
</script>

{#if render}
	{@render render(itemProps)}
{:else}
	<div {...itemProps}>{@render children?.()}</div>
{/if}
