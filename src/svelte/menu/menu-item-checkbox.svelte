<!--
@component
A `role="menuitemcheckbox"` item. It stays open after a click by default, like Ariakit.
-->
<script lang="ts">
	import MenuItem from "./menu-item.svelte";
	import type { MenuItemCheckboxProps } from "./menu-types.ts";

	const { checked, hideOnClick = false, ...rest }: MenuItemCheckboxProps = $props();
</script>

<MenuItem role="menuitemcheckbox" aria-checked={checked} {hideOnClick} {...rest} />
