import { getContext } from "svelte";
import type { SelectController } from "../../select/select-controller.ts";

// The value is one stable controller, so reading it never updates a component again.
export const SELECT_CONTEXT = Symbol("SelectContext");

export function select_context_get(owner: string) {
	const select = getContext<SelectController | undefined>(SELECT_CONTEXT);
	if (!select) throw new Error(`${owner} must be used within SelectProvider`);
	return select;
}
