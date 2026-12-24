import { getContext } from "svelte";
import { createSubscriber } from "svelte/reactivity";
import type { TooltipController } from "../../tooltip/tooltip-controller.ts";

// The value is one stable controller, so reading it never updates a component again.
export const TOOLTIP_CONTEXT = Symbol("TooltipContext");

export function tooltip_context_get(owner: string) {
	const tooltip = getContext<TooltipController | undefined>(TOOLTIP_CONTEXT);
	if (!tooltip) throw new Error(`${owner} must be used within TooltipProvider`);
	return tooltip;
}

/**
 * Read the controller's snapshot in a template or an effect, and run it again on each change.
 * It does the job of React's useSyncExternalStore.
 */
export function tooltip_snapshot_reader(tooltip: TooltipController) {
	const subscribe = createSubscriber((update) => tooltip.subscribe(update));
	return () => {
		subscribe();
		return tooltip.getSnapshot();
	};
}
