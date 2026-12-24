import type { TooltipController } from "./tooltip-controller.ts";

/**
 * The part of an anchor event that the rules read. Native events and React events both have it.
 */
type AnchorEvent = {
	type: string;
	target: EventTarget | null;
	currentTarget: EventTarget | null;
	defaultPrevented: boolean;
	pointerType?: string;
	relatedTarget?: EventTarget | null;
	key?: string;
	altKey?: boolean;
	ctrlKey?: boolean;
	metaKey?: boolean;
};

type AnchorOptions = {
	focusable: boolean;
	disabled: boolean;
	showOnHover: () => boolean;
	showOnFocus: () => boolean;
};

/**
 * The DOM events that the returned function reads.
 */
export const TOOLTIP_ANCHOR_EVENTS = [
	"pointerenter",
	"pointermove",
	"pointerleave",
	"pointerdown",
	"focus",
	"blur",
	"keydown",
] as const;

const MODIFIER_KEYS = new Set(["Alt", "AltGraph", "Control", "Meta", "Shift"]);

/**
 * The hover, focus, and key rules of one anchor. The React and the Svelte `TooltipAnchor` both use it.
 * Call the returned function for each event, after the app's own handlers.
 */
export function createTooltipAnchor(tooltip: TooltipController) {
	// Whether the current focus came from the keyboard. Reset on blur.
	let keyboardFocus = false;

	return (event: AnchorEvent, options: AnchorOptions) => {
		const { focusable, disabled, showOnHover, showOnFocus } = options;
		const element = event.currentTarget as HTMLElement;
		// An earlier handler that called preventDefault takes the event. Escape is the exception: the layer
		// stack marks a used Escape before the anchor sees it, and the key rule must still record it.
		if (event.defaultPrevented && event.key !== "Escape") return;
		switch (event.type) {
			case "pointerenter":
				// Touch never opens a tooltip. Chrome's mouse events after a tap are not pointer events.
				if (event.pointerType === "touch" || disabled) return;
				tooltip.pointerEnter();
				return;
			case "pointermove":
				if (event.pointerType === "touch" || disabled || !showOnHover()) return;
				tooltip.pointerMove(element);
				return;
			case "pointerleave":
				tooltip.pointerLeave(event.relatedTarget ?? null);
				return;
			case "pointerdown":
				tooltip.pointerDown();
				return;
			case "focus":
				// Focus on a nested control belongs to that control.
				if (event.target !== element || !focusable || disabled) return;
				// :focus-visible is the browser's own keyboard check. A mouse press or a tap on a button does not match.
				keyboardFocus = element.matches(":focus-visible");
				if (keyboardFocus && showOnFocus()) tooltip.focus(element);
				return;
			case "blur":
				if (event.target !== element) return;
				keyboardFocus = false;
				tooltip.blur(event.relatedTarget ?? null);
				return;
			case "keydown": {
				if (keyboardFocus || !focusable || disabled || event.target !== element) return;
				if (event.altKey || event.ctrlKey || event.metaKey || MODIFIER_KEYS.has(event.key!)) return;
				// A key after a mouse focus switches to keyboard use once per focus, as in Ariakit.
				// Escape counts too, so the next key cannot reopen the tooltip that Escape closed.
				if (event.key === "Escape") {
					keyboardFocus = true;
					return;
				}
				// Let the other key handlers run first, and respect their preventDefault.
				queueMicrotask(() => {
					if (event.defaultPrevented || element.ownerDocument.activeElement !== element) return;
					keyboardFocus = true;
					if (showOnFocus()) tooltip.focus(element);
				});
			}
		}
	};
}
