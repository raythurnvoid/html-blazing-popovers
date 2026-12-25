<!-- One button with one menu, the shape most stories need. -->
<script lang="ts">
	import { Menu, MenuButton, MenuProvider, type MenuProps, type MenuProviderProps } from "./menu.ts";

	const {
		label,
		children,
		gutter,
		shift,
		unmountOnHide,
		...provider
	}: Omit<MenuProviderProps, "children"> &
		Pick<MenuProps, "children" | "gutter" | "shift" | "unmountOnHide"> & { label: string } = $props();
</script>

<MenuProvider {...provider}>
	<MenuButton>{label}</MenuButton>
	<Menu class="story-Menu" {gutter} {shift} {unmountOnHide}>{@render children?.()}</Menu>
</MenuProvider>
