<!-- One button with one popover, the shape most stories need. -->
<script lang="ts">
	import {
		Popover,
		PopoverDisclosure,
		PopoverProvider,
		type PopoverProps,
		type PopoverProviderProps,
	} from "./popover.ts";

	const {
		label,
		placement,
		open,
		setOpen,
		gutter = 4,
		children,
		...rest
	}: Omit<PopoverProviderProps, "children"> &
		Pick<PopoverProps, "children" | "gutter" | "overflowPadding" | "unmountOnHide" | "hideOnEscape"> & {
			label: string;
		} = $props();
</script>

<PopoverProvider {placement} {open} {setOpen}>
	<PopoverDisclosure>{label}</PopoverDisclosure>
	<Popover class="story-Popover" {gutter} {...rest} aria-label={label}>{@render children?.()}</Popover>
</PopoverProvider>
