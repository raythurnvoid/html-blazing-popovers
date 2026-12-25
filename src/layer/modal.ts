/**
 * Call it when a layer opens. The returned function is true while a native modal dialog that opened
 * after the layer is open. That dialog is above the layer and owns the input.
 */
export function modal_watch(doc: Document) {
	const before = new Set(doc.querySelectorAll("dialog:modal"));
	return () => [...doc.querySelectorAll("dialog:modal")].some((dialog) => !before.has(dialog));
}
