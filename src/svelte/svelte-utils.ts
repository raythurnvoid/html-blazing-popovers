import type { Attachment } from "svelte/attachments";
import { createSubscriber } from "svelte/reactivity";
import { focus_is_natively_tabbable, focus_needs_safari_tab_index } from "../layer/focus.ts";

/**
 * Read a controller's snapshot in a template or an effect, and run it again on each change.
 * It does the job of React's useSyncExternalStore.
 */
export function snapshot_reader<T>(controller: {
	subscribe: (listener: () => void) => () => void;
	getSnapshot: () => T;
}) {
	const subscribe = createSubscriber((update) => controller.subscribe(update));
	return () => {
		subscribe();
		return controller.getSnapshot();
	};
}

/**
 * Add an attribute that the element does not have, and return a function that takes it back.
 */
export function attribute_add(args: { node: HTMLElement; name: string; value: string }) {
	const { node, name, value } = args;

	if (node.hasAttribute(name)) return;
	node.setAttribute(name, value);
	return () => node.removeAttribute(name);
}

/**
 * Match Ariakit's Focusable: an element that cannot take focus gets `tabindex="0"`, and so does a button
 * in Safari. The rules depend on the tag, and only the element itself knows its tag.
 */
export const tab_stop_attach: Attachment<HTMLElement> = (node) => {
	if (focus_is_natively_tabbable(node) && !focus_needs_safari_tab_index(node)) return;
	return attribute_add({ node, name: "tabindex", value: "0" });
};
