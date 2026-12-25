<!--
@component
Owns one menu. Put one `MenuButton` and one `Menu` inside it, or a `ContextMenuTrigger` and a `Menu`.
A `MenuProvider` inside a `Menu` is a submenu: its `MenuButton` renders an item of the parent menu.

```svelte
<MenuProvider>
	<MenuButton>Actions</MenuButton>
	<Menu>
		<MenuItem onclick={copy}>Copy</MenuItem>
		<MenuProvider>
			<MenuButton>
				{#snippet render(props)}
					<MenuItem {...props}>Share</MenuItem>
				{/snippet}
			</MenuButton>
			<Menu gutter={8}>
				<MenuItem onclick={email}>Email</MenuItem>
			</Menu>
		</MenuProvider>
	</Menu>
</MenuProvider>
```
-->
<script lang="ts">
	import { getContext, setContext, untrack } from "svelte";
	import { createMenu, type MenuController } from "../../menu/menu-controller.ts";
	import { MENU_CONTEXT, MENU_LEVEL_CONTEXT } from "./menu-context.ts";
	import type { MenuProviderProps } from "./menu-types.ts";

	const parent = getContext<MenuController | undefined>(MENU_LEVEL_CONTEXT) ?? null;
	const {
		children,
		// Ariakit's default: a submenu opens beside its item, a root menu below its button.
		placement = parent ? "right-start" : "bottom-start",
		orientation = "vertical",
		virtualFocus = true,
		open,
		setOpen,
	}: MenuProviderProps = $props();
	const options = $derived({ placement, orientation, virtualFocus, open, setOpen });
	const menu = createMenu(
		untrack(() => options),
		parent,
	);
	setContext(MENU_CONTEXT, menu);

	$effect(() => {
		const next = options;
		// configure() moves focus, and that can call the setOpen of another layer. What those read must not
		// run this effect again.
		untrack(() => menu.configure(next));
	});

	$effect(() => () => menu.destroy({ focus: true }));
</script>

{@render children?.()}
