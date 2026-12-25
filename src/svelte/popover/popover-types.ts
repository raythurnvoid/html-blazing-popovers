import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { AnchorRect } from "../../layer/anchor-rect.ts";
import type { Placement } from "../../layer/placement.ts";

export type PopoverProviderProps = {
	children?: Snippet;
	/**
	 * Preferred side and alignment, with Ariakit names. The browser flips it when it does not fit.
	 * @default "bottom"
	 */
	placement?: Placement;
	/**
	 * Controlled open state. `true` forces it open, `false` forces it closed. Omit it for uncontrolled.
	 */
	open?: boolean;
	/**
	 * Called when an interaction asks to open or close, even when a controlled parent ignores it.
	 */
	setOpen?: (open: boolean) => void;
};

export type PopoverDisclosureProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the disclosure is a
	 * `button type="button"` around `children`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
};

export type PopoverProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
	children?: Snippet;
	/**
	 * Space between the disclosure and the popover, in pixels.
	 * @default 0
	 */
	gutter?: number;
	/**
	 * Least space between the popover and the viewport edges, in pixels, on the axis where the browser
	 * shifts it (across the side it opens on). Like Ariakit's `overflowPadding`.
	 * @default 8
	 */
	overflowPadding?: number;
	/**
	 * What a `-start` or `-end` popover does when it is too long for the space from its aligned edge to the
	 * viewport edge. With `false`, the browser flips it to the other alignment. With `true`, it slides along
	 * its anchor just as far as it needs, and it covers the anchor when neither side has room. A slid popover
	 * needs a `max-width` and a `max-height` that fit the viewport. Ariakit's `slide` is `true` by default.
	 * @default false
	 */
	slide?: boolean;
	/**
	 * Keep the user in the popover while it is open. Tab goes around inside it, a transparent backdrop
	 * takes the press outside that closes it, and focus goes back. It gets `aria-modal`. Focus that a script
	 * moves outside does not close it. The page does not become inert. It is read when the popover opens.
	 * @default false
	 */
	modal?: boolean;
	/**
	 * Close on Escape. A function is asked on each press. With `false`, the popover does not use the press.
	 * @default true
	 */
	hideOnEscape?: boolean | ((event: KeyboardEvent) => boolean);
	/**
	 * Show the popover beside this place in the viewport, not beside its disclosure. It is read on open, and
	 * again while open when a state that it reads changes. A popover that has no disclosure needs it. Focus
	 * then goes back to the element that had it before the open.
	 */
	getAnchorRect?: (disclosure: HTMLElement | null) => AnchorRect | null;
	/**
	 * Remove the content from the DOM while closed. With `false`, it stays mounted and hidden, like Ariakit.
	 * @default false
	 */
	unmountOnHide?: boolean;
};

export type PopoverDismissProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the dismiss is a `button type="button"`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
};
