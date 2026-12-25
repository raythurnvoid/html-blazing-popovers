type Outside = {
	/**
	 * True when the event target belongs to the layer: its anchor, its content, or a nested layer.
	 */
	inside: (target: EventTarget | null) => boolean;
	/**
	 * True while a modal above the layer made it inert. The layer then ignores outside events.
	 */
	covered: () => boolean;
	/**
	 * Close the layer. `"outside"` is a click or a right click outside, so focus must not go back to
	 * the anchor. `"toggle"` is one that left focus in the layer, because something kept it there, such as the
	 * backdrop of a popover around the layer. Then focus goes back to the anchor. `"focus"` means focus moved
	 * outside, and the focused element keeps it.
	 */
	close: (reason: "outside" | "toggle" | "focus") => void;
	/**
	 * Focus moved into the layer. A parent can refuse to close it, and the reason of that press must not count
	 * for a later close.
	 */
	focused?: () => void;
};

// The open layers that keep a press on the backdrop around them for themselves.
const open_positioners = new Set<HTMLElement>();

/**
 * Whether `target` is inside an element whose `aria-controls` names one of `ids`. Ariakit counts such
 * an element as part of the layer, so focus or a click on it (a filter button next to a search box)
 * does not close the layer.
 */
export function outside_controls(target: EventTarget | null, ids: Array<string | null | undefined>) {
	if (!target || typeof (target as Element).closest !== "function") return false;
	return ids.some((id) => !!id && !!(target as Element).closest(`[aria-controls~="${CSS.escape(id)}"]`));
}

/**
 * Listen for Ariakit's outside rules on `doc` and return a function that stops listening.
 *
 * A click closes only when the press also started outside, so a text selection dragged out of the
 * content does not close it. The click that opened the layer has no recorded press, so it is
 * ignored too. A right click outside and focus that moves outside also close it.
 *
 * With `positioner`, a press on the backdrop of a modal popover around the layer closes only the layer. A
 * hovercard does not pass it: the user did not open it with a press.
 */
export function outside_add(doc: Document, outside: Outside, positioner?: HTMLElement) {
	if (positioner) open_positioners.add(positioner);
	const press = () => outside.close(positioner?.contains(doc.activeElement) ? "toggle" : "outside");

	let pressedOutside: boolean | null = null;
	const onPointerDown = (event: Event) => {
		pressedOutside = !outside.covered() && !outside.inside(event.target);
	};
	const onClick = (event: Event) => {
		const pressed = pressedOutside;
		pressedOutside = null;
		if (!pressed || outside.covered() || outside.inside(event.target)) return;
		press();
	};
	const onContextMenu = (event: Event) => {
		if (outside.covered() || outside.inside(event.target)) return;
		press();
	};
	const onFocusIn = (event: Event) => {
		// Some browsers send focusin to the document itself when the window gets focus. Ignore it, like Ariakit.
		if (event.target === doc || outside.covered()) return;
		if (outside.inside(event.target)) outside.focused?.();
		else outside.close("focus");
	};
	doc.addEventListener("pointerdown", onPointerDown, true);
	doc.addEventListener("click", onClick, true);
	doc.addEventListener("contextmenu", onContextMenu, true);
	doc.addEventListener("focusin", onFocusIn);

	return () => {
		if (positioner) open_positioners.delete(positioner);
		doc.removeEventListener("pointerdown", onPointerDown, true);
		doc.removeEventListener("click", onClick, true);
		doc.removeEventListener("contextmenu", onContextMenu, true);
		doc.removeEventListener("focusin", onFocusIn);
	};
}

/**
 * Whether a layer inside `positioner` is open, such as the list of a select, that takes a press on the backdrop.
 */
export function outside_has_inner(positioner: HTMLElement) {
	return [...open_positioners].some((inner) => inner !== positioner && positioner.contains(inner));
}
