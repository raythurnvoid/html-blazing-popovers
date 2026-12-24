import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { Placement } from "../../layer/placement.ts";

export type TooltipProviderProps = {
	children?: Snippet;
	/**
	 * Preferred side and alignment, with Ariakit names. The browser flips it when it does not fit.
	 * @default "top"
	 */
	placement?: Placement;
	/**
	 * Hover show delay in milliseconds. Hide is immediate.
	 * @default 500
	 */
	timeout?: number;
	/**
	 * After this tooltip closes, every tooltip in the same document skips its show delay for this
	 * many milliseconds, like Ariakit.
	 * @default 300
	 */
	skipTimeout?: number;
	/**
	 * Use up the Escape press that closes the tooltip, so one press closes one layer. With `false`,
	 * the same press also reaches the layer or the dialog under the tooltip.
	 * @default true
	 */
	consumeEscape?: boolean;
	/**
	 * Close the tooltip when the anchor is pressed, like a native `title`. It stays closed until the
	 * pointer comes back or the focus moves here again. With `false`, a press leaves it as it is.
	 * @default false
	 */
	closeOnPress?: boolean;
	/**
	 * Controlled open state. `true` forces it open, `false` forces it closed. Omit it for uncontrolled.
	 */
	open?: boolean;
	/**
	 * Called when an interaction asks to open or close, even when a controlled parent ignores it.
	 */
	setOpen?: (open: boolean) => void;
};

export type TooltipAnchorProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
	children?: Snippet;
	/**
	 * Render your own element and spread the props on it. Without it, the anchor is a `div` around `children`.
	 */
	render?: Snippet<[props: HTMLAttributes<HTMLElement>]>;
	/**
	 * Show the tooltip on keyboard focus, and add `tabindex="0"` to an element that cannot take focus.
	 * @default true
	 */
	focusable?: boolean;
	/**
	 * Never show the tooltip from this anchor, mark it with `aria-disabled`, and take it out of the
	 * tab order, even when it has a `tabindex` prop.
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Show the tooltip on hover. A function is asked on each pointer move, like Ariakit, so it can
	 * skip hover while the anchor is in some state (for example, while its menu is open).
	 * @default true
	 */
	showOnHover?: boolean | ((event: PointerEvent) => boolean);
	/**
	 * Show the tooltip on keyboard focus. A function is asked each time, so it can skip a focus that the
	 * user did not move, for example the one a dialog sets when it opens. Unlike `focusable`, it does not
	 * change the tab order.
	 * @default true
	 */
	showOnFocus?: boolean | (() => boolean);
};

export type TooltipProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
	children?: Snippet;
	/**
	 * Space between the anchor and the tooltip, in pixels. A `TooltipArrow` adds half its size.
	 * @default 8
	 */
	gutter?: number;
	/**
	 * Remove the content from the DOM while closed. With `false`, it stays mounted and hidden.
	 * @default true
	 */
	unmountOnHide?: boolean;
	/**
	 * Let the pointer move from the anchor into the tooltip, so its text can be selected or clicked.
	 * With `false`, the tooltip and its gap let the pointer pass through to the page, and leaving the
	 * anchor closes it.
	 * @default true
	 */
	interactive?: boolean;
};

export type TooltipArrowProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
	/**
	 * Width and height of the arrow box, in pixels. The visible tip is about a third of it.
	 * @default 16
	 */
	size?: number;
	/**
	 * Stroke width. Read from the tooltip's border, or from a ring box-shadow, when omitted.
	 */
	borderWidth?: number;
};

/**
 * A text, or a function that reads it from the element each time. Without a text, no tooltip opens.
 */
export type TooltipText = string | null | undefined | ((anchor: HTMLElement) => string | null | undefined);

/**
 * The options of `tooltip()`. They are the props of `TooltipProvider`, `TooltipAnchor`, and `Tooltip`
 * that make sense for a plain text. Every other key goes to the content element.
 */
export type TooltipTextOptions = Omit<TooltipProviderProps, "children" | "open" | "setOpen"> &
	Pick<TooltipAnchorProps, "showOnHover" | "showOnFocus"> &
	Omit<TooltipProps, "children" | "unmountOnHide">;
