import type { Snippet } from "svelte";
import type { HTMLAttributes, HTMLInputAttributes, HTMLLabelAttributes } from "svelte/elements";
import type { Placement } from "../../layer/placement.ts";

export type ComboboxProviderProps = {
	children?: Snippet;
	/**
	 * The input text. Omit it for an uncontrolled input.
	 */
	value?: string;
	/**
	 * The first text of an uncontrolled input.
	 * @default ""
	 */
	defaultValue?: string;
	/**
	 * Called with the new text when the user types, picks an option, or clears the input.
	 */
	setValue?: (value: string) => void;
	/**
	 * Controlled open state. `true` forces it open, `false` forces it closed. Omit it for uncontrolled.
	 * An inline `ComboboxList` with no popover keeps it `true`.
	 */
	open?: boolean;
	/**
	 * Called when an interaction asks to open or close, even when a controlled parent ignores it.
	 */
	setOpen?: (open: boolean) => void;
	/**
	 * Preferred side and alignment, with Ariakit names. The browser flips it when it does not fit.
	 * @default "bottom-start"
	 */
	placement?: Placement;
	/**
	 * Let the arrow keys go through the input at the ends of the list: past the last option no option is
	 * active, and then the first one is. With `false`, the first option comes right after the last one.
	 * @default true
	 */
	compositeElementInFocusOrder?: boolean;
};

export type ComboboxLabelProps = Omit<HTMLLabelAttributes, "children"> & { children?: Snippet };

export type ComboboxProps = HTMLInputAttributes & {
	/**
	 * Open the list when the text changes.
	 * @default true
	 */
	showOnChange?: boolean;
	/**
	 * Open the list on a press on the input (main button, no Ctrl or Cmd), before the release.
	 * @default true
	 */
	showOnClick?: boolean;
	/**
	 * Open the list with ArrowDown or ArrowUp while it is closed.
	 * @default true
	 */
	showOnKeyPress?: boolean;
	/**
	 * After each text change, make the first option active, like Ariakit's `autoSelect`. Any navigation
	 * key turns it off until the next change.
	 * @default false
	 */
	autoSelect?: boolean;
};

export type ComboboxPopoverProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
	children?: Snippet;
	/**
	 * Space between the input and the list, in pixels.
	 * @default 0
	 */
	gutter?: number;
	/**
	 * Make the list as wide as the input, with CSS `anchor-size()`.
	 * @default false
	 */
	sameWidth?: boolean;
	/**
	 * Least space between the list and the viewport edges, in pixels, on the axis where the browser
	 * shifts it. Like Ariakit's `overflowPadding`.
	 * @default 8
	 */
	overflowPadding?: number;
	/**
	 * Remove the content from the DOM while closed. With `false`, it stays mounted and hidden, like Ariakit.
	 * @default false
	 */
	unmountOnHide?: boolean;
	/**
	 * Clear the active option when the pointer leaves the list. With `false` it stays active, so Enter still
	 * picks it. Ariakit has this prop on the item.
	 * @default true
	 */
	blurOnHoverEnd?: boolean;
};

export type ComboboxListProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & { children?: Snippet };

type ItemClickRule = boolean | ((event: MouseEvent & { currentTarget: HTMLElement }) => boolean);

export type ComboboxItemProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the option is a `div` around `children`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
	/**
	 * The text this option writes into the input on click (with `setValueOnClick`).
	 */
	value?: string;
	/**
	 * A disabled option keeps `aria-disabled="true"`, ignores clicks, and is skipped by the keys.
	 */
	disabled?: boolean;
	/**
	 * Write `value` into the input on click or Enter. A function gets the click event.
	 * @default true
	 */
	setValueOnClick?: ItemClickRule;
	/**
	 * Close the list after a click or Enter. A function gets the click event.
	 * @default true when the option has a value
	 */
	hideOnClick?: ItemClickRule;
};

export type ComboboxCancelProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the button is a `button type="button"`
	 * around `children`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
};
