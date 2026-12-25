import { anchor_name_add } from "../layer/anchor-name.ts";
import { anchor_rect_place, type AnchorRect } from "../layer/anchor-rect.ts";
import { focus_first_in, focus_is_focusable, focus_last_in } from "../layer/focus.ts";
import { layer_stack_add } from "../layer/layer-stack.ts";
import { modal_watch } from "../layer/modal.ts";
import { outside_add, outside_has_inner } from "../layer/outside.ts";
import type { Placement } from "../layer/placement.ts";

export type PopoverOptions = {
	placement: Placement;
	open: boolean | undefined;
	setOpen: ((open: boolean) => void) | undefined;
};

/**
 * The options that `Popover` gets as props.
 */
export type PopoverContentOptions = {
	modal: boolean;
	hideOnEscape: boolean | ((event: KeyboardEvent) => boolean);
	getAnchorRect: ((disclosure: HTMLElement | null) => AnchorRect | null) | undefined;
};

/**
 * Why the popover asked to close. Focus restore reads it.
 */
type PopoverCloseReason = "toggle" | "outside" | "escape" | "dismiss";

export type PopoverController = ReturnType<typeof createPopover>;

let next_anchor_id = 0;

function is_node(target: EventTarget | null): target is Node {
	return !!target && typeof (target as Node).nodeType === "number";
}

/**
 * The state of one popover. Opening and closing it renders only `Popover`, not the disclosure:
 * the controller writes the disclosure's aria attributes to the DOM itself.
 */
export function createPopover(initial: PopoverOptions) {
	const anchorName = `--np-popover-${++next_anchor_id}`;
	let options = initial;
	let contentOptions: PopoverContentOptions = { modal: false, hideOnEscape: true, getAnchorRect: undefined };
	// Start closed even when controlled open. The first configure() opens it.
	let open = false;
	let disclosure: HTMLElement | null = null;
	// The element over the rect of `getAnchorRect`. The popover then shows beside it, not beside the disclosure.
	let rectAnchor: HTMLElement | null = null;
	// The element that had focus when a popover without a disclosure opened. It gets focus back on close.
	let focusedBefore: Element | null = null;
	let positioner: HTMLElement | null = null;
	let content: HTMLElement | null = null;
	// What the components render from. A new object on each change, so useSyncExternalStore and the
	// React Compiler see the change. Components must not read the mutable variables above in render.
	let snapshot = { open, placement: options.placement };
	// The last close request. A controlled parent can apply it a render later, and focus restore
	// still needs to know that the close came from an outside click. Cleared on open.
	let closeReason: PopoverCloseReason | null = null;
	let shown: {
		anchor: HTMLElement;
		positioner: HTMLElement;
		underModal: () => boolean;
		hide: () => void;
	} | null = null;
	const listeners = new Set<() => void>();

	function notify() {
		snapshot = { open, placement: options.placement };
		for (const listener of listeners) listener();
	}

	function anchor() {
		return rectAnchor ?? disclosure;
	}

	/**
	 * The disclosure and the positioner count as inside. A nested popover or a tooltip inside the content
	 * is a DOM child of the positioner, even though the browser shows it in the top layer.
	 */
	function inside(target: EventTarget | null) {
		return is_node(target) && (!!disclosure?.contains(target) || !!positioner?.contains(target));
	}

	/**
	 * True while a modal above the popover made it inert. Ariakit marks the tree outside a modal with
	 * `inert`. The modal owns the input then, so the popover ignores outside events and Escape, and
	 * stays open under it, like an Ariakit popover under a modal that opened later.
	 *
	 * An app can also turn off its own region with `hidden` and `inert`. That is not a modal. The
	 * anchor is hidden then, so the popover is not covered, and an outside click or Escape still closes it.
	 *
	 * A native modal dialog marks nothing. A `modal` popover stays open under it, so it checks for one.
	 */
	function covered() {
		if (contentOptions.modal && shown?.underModal()) return true;
		return !!positioner?.closest("[inert]") && !!anchor()?.checkVisibility();
	}

	/**
	 * Write the disclosure's aria attributes. React does not own them, because the disclosure never
	 * passes them, so the disclosure does not render on open or close.
	 */
	function writeAnchorAria() {
		if (!disclosure) return;
		disclosure.setAttribute("aria-expanded", open ? "true" : "false");
		// Like Ariakit, point at the content only while it is in the DOM.
		if (content?.id) disclosure.setAttribute("aria-controls", content.id);
		else disclosure.removeAttribute("aria-controls");
	}

	/**
	 * Put the anchor at the rect of `getAnchorRect`. It is in the page only while the popover shows.
	 */
	function placeRectAnchor() {
		const rect = open && positioner?.isConnected ? contentOptions.getAnchorRect?.(disclosure) : null;
		rectAnchor = anchor_rect_place({ doc: positioner?.ownerDocument ?? document, element: rectAnchor, rect });
	}

	/**
	 * Show the popover while it is open and both elements are in the document.
	 */
	function sync() {
		placeRectAnchor();
		const currentAnchor = anchor();
		const nextAnchor = open && currentAnchor?.isConnected ? currentAnchor : null;
		const nextPositioner = open && positioner?.isConnected ? positioner : null;

		if (shown && (shown.anchor !== nextAnchor || shown.positioner !== nextPositioner)) {
			shown.hide();
			shown = null;
		}

		if (!shown && nextAnchor && nextPositioner) {
			const shownAnchor = nextAnchor;
			const shownPositioner = nextPositioner;
			const doc = shownAnchor.ownerDocument;
			const win = doc.defaultView!;
			const removeAnchorName = anchor_name_add(shownAnchor, anchorName);
			// `source` ties the popover to the anchor for focus order and for popover nesting.
			if (!shownPositioner.matches(":popover-open")) shownPositioner.showPopover({ source: shownAnchor });

			const { modal } = contentOptions;
			const removeLayer = layer_stack_add(win, { escape, tab: modal ? tab : undefined });
			// The backdrop of a modal popover takes every press outside.
			const removeOutside = modal
				? () => {}
				: outside_add(
						doc,
						{
							inside,
							covered,
							// Focus that moved outside stays there, so it is not an "outside" close for focus restore.
							close: (reason) => request(false, reason === "outside" ? "outside" : null),
						},
						shownPositioner,
					);

			// Paint one frame without data-enter so a CSS enter transition can run.
			let frame = win.requestAnimationFrame(() => {
				frame = win.requestAnimationFrame(() => {
					content?.setAttribute("data-enter", "");
				});
			});

			// Move focus in after the current event, like Ariakit. Focus that is already inside stays.
			queueMicrotask(() => {
				if (shown?.positioner !== shownPositioner || !content) return;
				if (content.contains(doc.activeElement)) return;
				const target =
					[...content.querySelectorAll("[autofocus],[data-autofocus=true]")].find(focus_is_focusable) ??
					focus_first_in(content) ??
					content;
				target.focus({ preventScroll: true });
			});

			shown = {
				anchor: shownAnchor,
				positioner: shownPositioner,
				underModal: modal_watch(doc),
				hide: () => {
					win.cancelAnimationFrame(frame);
					content?.removeAttribute("data-enter");
					removeOutside();
					removeLayer();
					removeAnchorName();
					if (shownPositioner.matches(":popover-open")) shownPositioner.hidePopover();
				},
			};
		}
	}

	/**
	 * Ariakit's focus restore: go back to the disclosure, or without one to the element that had focus
	 * before. Not when focus already sits on another element outside the popover, or when an outside click or
	 * right click closed it. A press on the backdrop of a popover around it leaves focus inside, so then it does.
	 */
	function restoreFocus() {
		const target = disclosure ?? (focusedBefore as HTMLElement | null);
		if (!target) return;
		const active = target.ownerDocument.activeElement;
		const focusInside = !!positioner?.contains(active);
		if (closeReason === "outside" && !focusInside) return;
		if (active && !focusInside && focus_is_focusable(active)) return;
		target.focus({ preventScroll: true });
	}

	/**
	 * Focus the first or the last control of a modal popover, so Tab goes around inside it.
	 */
	function focusEdge(edge: "first" | "last") {
		if (!content) return;
		const target = edge === "first" ? focus_first_in(content) : focus_last_in(content);
		(target ?? content).focus({ preventScroll: true });
	}

	function applyOpen(value: boolean) {
		if (open === value) return;
		open = value;
		if (value) {
			closeReason = null;
			focusedBefore = disclosure ? null : (positioner?.ownerDocument ?? document).activeElement;
		} else {
			// Restore focus before the content hides, so focus never falls back to the page body.
			restoreFocus();
		}

		writeAnchorAria();
		sync();
		notify();
	}

	/**
	 * Ask for a new open state. An uncontrolled popover applies it. `setOpen` always hears about it,
	 * even when a controlled parent keeps its `open` prop as it is.
	 */
	function request(value: boolean, reason: PopoverCloseReason | null = null) {
		if (value === open) return;
		if (!value) closeReason = reason;
		if (options.open === undefined) applyOpen(value);
		options.setOpen?.(value);
	}

	function escape(event: KeyboardEvent) {
		if (!open || covered()) return false;
		// A press inside the content goes to the content's own key handler instead. It runs after the
		// handlers inside the content, so a control that uses Escape first can keep the popover open.
		if (is_node(event.target) && content?.contains(event.target)) return false;
		return closeOnEscape(event);
	}

	function closeOnEscape(event: KeyboardEvent) {
		// Only the open list of a customizable `<select>` puts focus on an option. The browser closes it.
		if (event.target instanceof HTMLOptionElement) return false;
		const { hideOnEscape } = contentOptions;
		if (!(typeof hideOnEscape === "function" ? hideOnEscape(event) : hideOnEscape)) return false;
		request(false, "escape");
		return true;
	}

	/**
	 * Tab while focus is outside a modal popover, for example because the focused control went away.
	 */
	function tab(event: KeyboardEvent) {
		if (covered() || positioner?.contains(positioner.ownerDocument.activeElement)) return false;
		focusEdge(event.shiftKey ? "last" : "first");
		return true;
	}

	const popover = {
		/**
		 * The anchor-name the anchor gets while the popover is open.
		 */
		anchorName,
		getSnapshot: () => snapshot,
		subscribe: (listener: () => void) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		configure(next: PopoverOptions) {
			const placementChanged = options.placement !== next.placement;
			options = next;
			if (next.open !== undefined) applyOpen(next.open);
			if (placementChanged) notify();
		},
		/**
		 * `Popover` calls it before the provider calls `configure`, so the first open sees these options.
		 */
		configureContent(next: PopoverContentOptions) {
			contentOptions = next;
			if (open && (next.getAnchorRect || rectAnchor)) sync();
		},
		request,
		focusEdge,
		/**
		 * The key handler of the content. It runs after the handlers inside the content. A control that
		 * already used Escape (a combobox, an input that clears itself) called preventDefault, and the
		 * popover stays open. The preventDefault here tells a dialog around the popover that the press is used.
		 */
		handleKeyDown(event: KeyboardEvent) {
			if (event.key !== "Escape" || event.isComposing || event.defaultPrevented || covered()) return;
			if (closeOnEscape(event)) event.preventDefault();
		},
		/**
		 * A press on the backdrop closes the popover. While a list, a menu or a popover inside it is open, the
		 * press closes only that one.
		 */
		handleBackdropMouseDown(event: { preventDefault: () => void }) {
			// The press must not take the focus away again.
			event.preventDefault();
			if (!positioner || !outside_has_inner(positioner)) request(false, "toggle");
		},
		/**
		 * Register the disclosure node. A popover has one disclosure.
		 */
		registerAnchor(element: HTMLElement | null, previous: HTMLElement | null) {
			if (element) {
				disclosure = element;
				writeAnchorAria();
				sync();
				return;
			}
			if (disclosure !== previous) return;
			disclosure = null;
			sync();
			// A replacement anchor can attach later in the same commit. Close only when none did.
			queueMicrotask(() => {
				if (!anchor()) request(false);
			});
		},
		setPositioner(element: HTMLElement | null) {
			positioner = element;
			if (element) {
				sync();
				return;
			}
			// StrictMode detaches and attaches a new ref in the same commit. Wait, so the popover does not
			// hide and show again. A real unmount still hides it: the next sync finds no positioner.
			queueMicrotask(sync);
		},
		setContent(element: HTMLElement | null) {
			content = element;
			writeAnchorAria();
		},
		/**
		 * `focus` gives focus back, like a close. A React component cannot ask for it: StrictMode and Fast
		 * Refresh also run its cleanup.
		 */
		destroy(args?: { focus: boolean }) {
			if (open && args?.focus) restoreFocus();
			// Also update the disclosure's aria attributes and the `Popover` snapshot. A remount after Fast
			// Refresh must start closed, or the next trigger click would ask to close a popover that is already closed.
			open = false;
			sync();
			writeAnchorAria();
			notify();
		},
	};

	return popover;
}
