<!-- A submenu: its button is an item of the menu around it. -->
<script lang="ts">
	import type { Snippet } from "svelte";
	import { Menu, MenuButton, MenuItem, MenuProvider } from "./menu.ts";

	const {
		name,
		contained = false,
		virtualFocus,
		children,
	}: { name: string; contained?: boolean; virtualFocus?: boolean; children: Snippet } = $props();
</script>

<MenuProvider {virtualFocus}>
	<MenuButton>
		{#snippet render(props)}
			<MenuItem class="story-MenuItem" {...props}>{name}</MenuItem>
		{/snippet}
	</MenuButton>
	<Menu class={["story-Menu", contained && "story-Menu-contained"]} gutter={8} shift={-5}>{@render children()}</Menu>
</MenuProvider>
