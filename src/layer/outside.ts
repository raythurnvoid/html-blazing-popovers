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
	 * the anchor. `"focus"` means focus moved outside, and the focused element keeps it.
	 */
	close: (reason: "outside" | "focus") => void;
};

// The layers that close on a press outside, for each document.
const open_layers = new WeakMap<Document, Set<Outside>>();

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
 */
export function outside_add(doc: Document, outside: Outside) {
	const layers = open_layers.get(doc) ?? new Set();
	open_layers.set(doc, layers.add(outside));

	let pressedOutside: boolean | null = null;
	const onPointerDown = (event: Event) => {
		pressedOutside = !outside.covered() && !outside.inside(event.target);
	};
	const onClick = (event: Event) => {
		const pressed = pressedOutside;
		pressedOutside = null;
		if (!pressed || outside.covered() || outside.inside(event.target)) return;
		outside.close("outside");
	};
	const onContextMenu = (event: Event) => {
		if (outside.covered() || outside.inside(event.target)) return;
		outside.close("outside");
	};
	const onFocusIn = (event: Event) => {
		// Some browsers send focusin to the document itself when the window gets focus. Ignore it, like Ariakit.
		if (event.target === doc || outside.covered() || outside.inside(event.target)) return;
		outside.close("focus");
	};
	doc.addEventListener("pointerdown", onPointerDown, true);
	doc.addEventListener("click", onClick, true);
	doc.addEventListener("contextmenu", onContextMenu, true);
	doc.addEventListener("focusin", onFocusIn);

	return () => {
		layers.delete(outside);
		doc.removeEventListener("pointerdown", onPointerDown, true);
		doc.removeEventListener("click", onClick, true);
		doc.removeEventListener("contextmenu", onContextMenu, true);
		doc.removeEventListener("focusin", onFocusIn);
	};
}

/**
 * Call it when a layer with a backdrop opens. The returned function is true while a layer that opened later,
 * such as the list of a select inside it, closes on a press outside. The backdrop leaves the press to that layer.
 */
export function outside_watch(doc: Document) {
	const before = new Set(open_layers.get(doc));
	return () => [...(open_layers.get(doc) ?? [])].some((layer) => !before.has(layer));
}
