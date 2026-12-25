import { select_context_get } from "./select-context.ts";
import SelectItemComponent from "./select-item.svelte";
import { snapshot_reader } from "../svelte-utils.ts";

export { default as SelectProvider } from "./select-provider.svelte";
export { default as SelectLabel } from "./select-label.svelte";
export { default as Select } from "./select.svelte";
export { default as SelectPopover } from "./select-popover.svelte";
export { default as SelectSearch } from "./select-search.svelte";
export { default as SelectList } from "./select-list.svelte";
export { default as SelectGroup } from "../layer/group.svelte";
export { default as SelectGroupLabel } from "../layer/group-label.svelte";

export const SelectItem = Object.assign(SelectItemComponent, {
	/**
	 * Whether the option with `value` is the active option. It is the one subscription a caller may add
	 * inside an option, for example to keep a row's action buttons out of the Tab order unless the row is
	 * active. Call it while the row's component starts, and call the function it returns in the template.
	 * The select's own parts never use it.
	 */
	useActive(value: () => string) {
		const select = select_context_get("SelectItem.useActive");
		const readActive = snapshot_reader({ subscribe: select.subscribeActive, getSnapshot: select.getActiveValue });
		return () => readActive() === value();
	},
});

export type {
	SelectAnchorRect,
	SelectItemProps,
	SelectLabelProps,
	SelectListProps,
	SelectPopoverProps,
	SelectProps,
	SelectProviderProps,
	SelectSearchProps,
	SelectValue,
} from "./select-types.ts";
