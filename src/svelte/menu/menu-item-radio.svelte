<!--
@component
A `role="menuitemradio"` item: one choice of a set, like Ariakit. Put each set in its own
`MenuGroup` when a menu has more than one. It stays open after a click by default, like Ariakit.
-->
<script lang="ts">
	import MenuItem from "./menu-item.svelte";
	import type { MenuItemRadioProps } from "./menu-types.ts";

	const { checked, hideOnClick = false, ...rest }: MenuItemRadioProps = $props();
</script>

<MenuItem role="menuitemradio" aria-checked={checked} {hideOnClick} {...rest} />
