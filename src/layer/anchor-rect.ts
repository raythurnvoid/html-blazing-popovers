/**
 * A place in the viewport, in pixels. A missing value is 0. A `DOMRect` fits too.
 */
export type AnchorRect = { x?: number; y?: number; width?: number; height?: number };

/**
 * Put a fixed element over `rect`, so CSS anchor positioning can place a layer beside it. The element
 * lives in body, so a transformed or contained ancestor cannot move it. Pass the element of the last
 * call to move it. Without a rect, that element leaves the page, and the result is null.
 */
export function anchor_rect_place(args: {
	doc: Document;
	element: HTMLElement | null;
	rect: AnchorRect | null | undefined;
}) {
	const { doc, rect } = args;

	if (!rect) {
		args.element?.remove();
		return null;
	}
	const element = args.element ?? doc.body.appendChild(doc.createElement("span"));
	element.setAttribute("aria-hidden", "true");
	Object.assign(element.style, {
		position: "fixed",
		left: `${rect.x ?? 0}px`,
		top: `${rect.y ?? 0}px`,
		width: `${rect.width ?? 0}px`,
		height: `${rect.height ?? 0}px`,
		pointerEvents: "none",
	});
	return element;
}
