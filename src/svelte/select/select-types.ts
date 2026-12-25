import type { Snippet } from "svelte";
import type { HTMLAttributes, HTMLInputAttributes } from "svelte/elements";
import type { Placement } from "../../layer/placement.ts";
import type { SelectAnchorRect, SelectValue } from "../../select/select-controller.ts";

export type { SelectAnchorRect, SelectValue };

export type SelectProviderProps<V extends SelectValue = SelectValue> = {
	children?: Snippet;
	/**
	 * The chosen value. An array makes a multi-value select. Omit it for an uncontrolled select.
	 */
	value?: V;
	/**
	 * The first value of an uncontrolled select.
	 * @default ""
	 */
	defaultValue?: V;
	/**
	 * Called with the new value when the user picks an option. Method syntax, so a caller can type the
	 * value it expects (a string, or a string array). `this: void` says it is safe to call unbound.
	 */
	setValue?(this: void, value: V): void;
	/**
	 * Controlled open state. `true` forces it open, `false` forces it closed. Omit it for uncontrolled.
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
};

export type SelectLabelProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & { children?: Snippet };

export type SelectProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the trigger is a `button type="button"`
	 * around `children`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
	/**
	 * A disabled trigger never opens. It goes to the rendered element, so a button gets `disabled`.
	 */
	disabled?: boolean;
	/**
	 * Letters and digits typed on the closed, focused trigger pick the next matching option, like a
	 * native select and like Ariakit. Turn it off when a value change starts expensive work.
	 * @default true
	 */
	typeahead?: boolean;
};

export type SelectPopoverProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
	children?: Snippet;
	/**
	 * Space between the trigger and the list, in pixels.
	 * @default 0
	 */
	gutter?: number;
	/**
	 * Make the list as wide as its trigger, with CSS `anchor-size()`.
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
	 * Remove the content from the DOM while closed. With `false`, it stays mounted and hidden, like
	 * Ariakit, and typeahead on the closed trigger can find the options.
	 * @default false
	 */
	unmountOnHide?: boolean;
	/**
	 * Move focus into the list when it opens. With `false`, focus stays on the trigger, and the arrow
	 * keys on the trigger move into the list.
	 * @default true
	 */
	autoFocusOnShow?: boolean;
	/**
	 * A virtual anchor in viewport pixels, for a list with no trigger, such as a picker at the text
	 * caret. The list shows next to this rectangle instead of the trigger.
	 */
	anchorRect?: SelectAnchorRect | null;
};

export type SelectSearchProps = HTMLInputAttributes & {
	/**
	 * After each text change, make the first option of the (filtered) list active, like Ariakit's
	 * `autoSelect`. Any navigation key turns it off until the next change.
	 * @default false
	 */
	autoSelect?: boolean;
};

export type SelectListProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & { children?: Snippet };

type ItemClickRule = boolean | ((event: MouseEvent & { currentTarget: HTMLElement }) => boolean);

export type SelectItemProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the option is a `div` around `children`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
	/**
	 * The value this option picks.
	 */
	value: string;
	/**
	 * A disabled option keeps `aria-disabled="true"`, ignores clicks, and is skipped by the keys and by
	 * typeahead, unless `accessibleWhenDisabled` is set.
	 */
	disabled?: boolean;
	/**
	 * Let the keys and typeahead still reach a disabled option, like Ariakit. A click, Enter, or Space
	 * still does nothing. Use it when the option says why it is disabled, so a keyboard user can read it.
	 * @default false
	 */
	accessibleWhenDisabled?: boolean;
	/**
	 * Pick this option's value on click, Enter, or Space. A function gets the click event, so a button
	 * inside the option can say no.
	 * @default true
	 */
	setValueOnClick?: ItemClickRule;
	/**
	 * Close the list after a click, Enter, or Space. A function gets the click event.
	 * @default true, or false for a multi-value select
	 */
	hideOnClick?: ItemClickRule;
};
