import { getContext } from "svelte";
import type { MenuController } from "../../menu/menu-controller.ts";

// Both values are one stable controller, so reading them never updates a component again.
// MENU_CONTEXT is the menu of the nearest MenuProvider. MENU_LEVEL_CONTEXT is the menu whose content
// holds the element: the level an item belongs to, and the parent of a nested MenuProvider.
export const MENU_CONTEXT = Symbol("MenuContext");
export const MENU_LEVEL_CONTEXT = Symbol("MenuLevelContext");

export function menu_context_get(owner: string) {
	const menu = getContext<MenuController | undefined>(MENU_CONTEXT);
	if (!menu) throw new Error(`${owner} must be used within MenuProvider`);
	return menu;
}

export function menu_level_get(owner: string) {
	const menu = getContext<MenuController | undefined>(MENU_LEVEL_CONTEXT);
	if (!menu) throw new Error(`${owner} must be used within Menu`);
	return menu;
}
