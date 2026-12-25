import { getContext } from "svelte";
import type { TooltipController } from "../../tooltip/tooltip-controller.ts";

// The value is one stable controller, so reading it never updates a component again.
export const TOOLTIP_CONTEXT = Symbol("TooltipContext");

export function tooltip_context_get(owner: string) {
	const tooltip = getContext<TooltipController | undefined>(TOOLTIP_CONTEXT);
	if (!tooltip) throw new Error(`${owner} must be used within TooltipProvider`);
	return tooltip;
}
