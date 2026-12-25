import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { AnchorRect } from "../../layer/anchor-rect.ts";
import type { Placement } from "../../layer/placement.ts";

export type MenuProviderProps = {
	children?: Snippet;
	/**
	 * Preferred side and alignment, with Ariakit names. The browser flips it when it does not fit.
	 * @default "bottom-start", or "right-start" for a submenu
	 */
	placement?: Placement;
	/**
	 * The arrow keys that move the active item. With `both`, Left and Right also move it to the previous and
	 * the next item, for items that sit in rows. The keys of a submenu still open and close it.
	 * @default "vertical"
	 */
	orientation?: "vertical" | "both";
	/**
	 * Keep DOM focus on the menu and only mark the active item, like Ariakit. With `false`, the active item
	 * takes focus. A submenu has its own value.
	 * @default true
	 */
	virtualFocus?: boolean;
	/**
	 * Controlled open state. `true` forces it open, `false` forces it closed. Omit it for uncontrolled.
	 */
	open?: boolean;
	/**
	 * Called when an interaction asks to open or close, even when a controlled parent ignores it.
	 */
	setOpen?: (open: boolean) => void;
};

export type MenuButtonProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the button is a `button type="button"`
	 * around `children`. In a submenu, render a `MenuItem`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
};

export type MenuProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
	children?: Snippet;
	/**
	 * Space between the button and the menu, in pixels.
	 * @default 0
	 */
	gutter?: number;
	/**
	 * Moves the menu along its button, in pixels, away from the aligned edge (Ariakit's `shift`). A
	 * negative value moves a `right-start` submenu up. Centered placements ignore it.
	 * @default 0
	 */
	shift?: number;
	/**
	 * Least space between the menu and the viewport edges, in pixels, on the axis where the browser
	 * shifts it. Like Ariakit's `overflowPadding`.
	 * @default 8
	 */
	overflowPadding?: number;
	/**
	 * What a `-start` or `-end` menu does when it is too long for the space from its aligned edge to the
	 * viewport edge. With `false`, the browser flips it to the other alignment. With `true`, it slides along
	 * its anchor just as far as it needs, and it covers the anchor when neither side has room. A slid menu
	 * needs a `max-width` and a `max-height` that fit the viewport. Ariakit's `slide` is `true` by default.
	 * @default false
	 */
	slide?: boolean;
	/**
	 * Keep the user in the menu while it is open. A transparent backdrop takes the press outside that closes
	 * it. Tab closes it too, and both move focus back. The page does not become inert. It is read when the
	 * menu opens. A submenu ignores it.
	 * @default false
	 */
	modal?: boolean;
	/**
	 * Show the menu beside this place in the viewport, not beside its button. It is read on open, and again
	 * while open when a state that it reads changes. A menu that has no button needs it. Focus then goes back
	 * to the element that had it before the open.
	 */
	getAnchorRect?: (anchor: HTMLElement | null) => AnchorRect | null;
	/**
	 * Remove the content from the DOM while closed. With `false`, it stays mounted and hidden, like Ariakit.
	 * @default false
	 */
	unmountOnHide?: boolean;
};

export type MenuItemProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the item is a `div` around `children`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
	/**
	 * A disabled item keeps `aria-disabled="true"`, ignores clicks, and is skipped by the keys and
	 * by typeahead, unless `accessibleWhenDisabled` is set.
	 */
	disabled?: boolean;
	/**
	 * Let the keys and typeahead still reach a disabled item, like Ariakit. A click, Enter, or Space
	 * still does nothing. Use it when the item says why it is disabled, so a keyboard user can read it.
	 * @default false
	 */
	accessibleWhenDisabled?: boolean;
	/**
	 * Close every menu level after a click.
	 * @default true
	 */
	hideOnClick?: boolean;
};

export type MenuItemCheckboxProps = Omit<MenuItemProps, "hideOnClick"> & {
	/**
	 * Whether the item is checked. The caller changes it in `onclick`.
	 */
	checked: boolean;
	/**
	 * Close every menu level after a click.
	 * @default false
	 */
	hideOnClick?: boolean;
};

export type MenuItemRadioProps = Omit<MenuItemProps, "hideOnClick"> & {
	/**
	 * Whether this is the chosen item of its set. The caller changes it in `onclick`.
	 */
	checked: boolean;
	/**
	 * Close every menu level after a click.
	 * @default false
	 */
	hideOnClick?: boolean;
};

export type ContextMenuTriggerProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the trigger is a `div` around `children`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
};
