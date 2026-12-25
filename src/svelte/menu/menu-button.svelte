<!--
@component
The button that opens the menu. It gets `aria-haspopup="menu"`, `aria-expanded`, and
`aria-controls`, like Ariakit. Opening and closing do not update it.

A click toggles a root menu. A mouse click focuses the menu with no active item. Enter, Space, and
the arrow key toward the menu open it with the first item active (ArrowUp: the last). In a submenu,
a click opens it and never closes it, and the parent menu handles the keys.
-->
<script lang="ts">
	import { createAttachmentKey, type Attachment } from "svelte/attachments";
	import type { HTMLAttributes } from "svelte/elements";
	import { menu_button_click, menu_button_key_down } from "../../menu/menu-events.ts";
	import { tab_stop_attach } from "../svelte-utils.ts";
	import { menu_context_get } from "./menu-context.ts";
	import type { MenuButtonProps } from "./menu-types.ts";

	const { id, render, children, onclick, onkeydown, ...rest }: MenuButtonProps = $props();
	const menu = menu_context_get("MenuButton");
	const generatedId = $props.id();

	const register: Attachment<HTMLElement> = (node) => {
		menu.registerButton(node, null);
		return () => menu.registerButton(null, node);
	};

	// Safari does not focus a button on click. The tabindex makes it take focus, so focus restore and
	// the outside rules see the button as the focused element, like Ariakit. A submenu item keeps -1.
	const attachments = {
		[createAttachmentKey()]: register,
		...(!menu.isSubmenu && { [createAttachmentKey()]: tab_stop_attach }),
	};
	const buttonProps = $derived<HTMLAttributes<HTMLElement>>({
		"aria-haspopup": "menu",
		...rest,
		id: id ?? generatedId,
		onclick: (event) => {
			onclick?.(event);
			menu_button_click(menu, event);
		},
		onkeydown: (event) => {
			onkeydown?.(event);
			menu_button_key_down(menu, event);
		},
		...attachments,
	});
</script>

{#if render}
	{@render render(buttonProps)}
{:else}
	<button type="button" {...buttonProps}>{@render children?.()}</button>
{/if}
