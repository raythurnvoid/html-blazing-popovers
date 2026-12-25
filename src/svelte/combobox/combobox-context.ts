import { getContext } from "svelte";
import type { ComboboxController } from "../../combobox/combobox-controller.ts";

// The controller is one stable object, so reading it never updates a component again. The text changes
// with the controlled input text, and only the input reads it.
export const COMBOBOX_CONTEXT = Symbol("ComboboxContext");
export const COMBOBOX_TEXT_CONTEXT = Symbol("ComboboxTextContext");
// True inside a ComboboxPopover, whose content already runs the pointer handlers for the whole popup.
export const COMBOBOX_IN_POPOVER_CONTEXT = Symbol("ComboboxInPopoverContext");

export type ComboboxTextContext = { readonly value: string | undefined; readonly defaultValue: string };

export function combobox_context_get(owner: string) {
	const combobox = getContext<ComboboxController | undefined>(COMBOBOX_CONTEXT);
	if (!combobox) throw new Error(`${owner} must be used within ComboboxProvider`);
	return combobox;
}
