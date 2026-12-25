import { getContext } from "svelte";
import type { PopoverController } from "../../popover/popover-controller.ts";

// The value is one stable controller, so reading it never updates a component again.
export const POPOVER_CONTEXT = Symbol("PopoverContext");

export function popover_context_get(owner: string) {
	const popover = getContext<PopoverController | undefined>(POPOVER_CONTEXT);
	if (!popover) throw new Error(`${owner} must be used within PopoverProvider`);
	return popover;
}
