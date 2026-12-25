import { placement_side } from "../layer/placement.ts";
import type { MenuController } from "./menu-controller.ts";

// The event rules of the elements around a menu. The React and the Svelte components both use them, each
// after the app's own handler, so its preventDefault can stop them.

/**
 * The parts of an event that the rules read. Native events and React events both have them.
 */
type MenuElementEvent = {
	currentTarget: HTMLElement;
	defaultPrevented: boolean;
	preventDefault: () => void;
};

type MenuElementMouseEvent = MenuElementEvent &
	Pick<MouseEvent, "detail" | "button" | "clientX" | "clientY" | "shiftKey" | "ctrlKey" | "metaKey" | "altKey">;

type MenuElementKeyEvent = MenuElementEvent & Pick<KeyboardEvent, "key" | "shiftKey">;

/**
 * The keys that open a root menu from its button, and the item they make active. They follow the side
 * the menu opens on, like Ariakit. `left` and `right` are logical, so in RTL they swap.
 */
const BUTTON_OPEN_KEYS: Record<string, Partial<Record<string, "keyboard-first" | "keyboard-last">>> = {
	top: { ArrowDown: "keyboard-first", ArrowUp: "keyboard-last" },
	bottom: { ArrowDown: "keyboard-first", ArrowUp: "keyboard-last" },
	right: { ArrowRight: "keyboard-first" },
	left: { ArrowLeft: "keyboard-first" },
};

function menu_button_ignores(event: MenuElementEvent) {
	const target = event.currentTarget;
	return event.defaultPrevented || target.matches(":disabled") || target.getAttribute("aria-disabled") === "true";
}

export function menu_button_click(menu: MenuController, event: MenuElementMouseEvent) {
	if (menu_button_ignores(event)) return;
	// A click from Enter or Space has no detail.
	const keyboard = event.detail === 0;
	if (menu.isSubmenu) menu.openFromButton(keyboard ? "keyboard-first" : "hover");
	else if (menu.getSnapshot().open) menu.request(false, "toggle");
	else menu.openFromButton(keyboard ? "keyboard-first" : "pointer");
}

export function menu_button_key_down(menu: MenuController, event: MenuElementKeyEvent) {
	if (menu_button_ignores(event) || menu.isSubmenu) return;
	let side = placement_side(menu.getSnapshot().placement);
	// A `right` menu opens on the left in RTL, so the key toward it is ArrowLeft.
	if (getComputedStyle(event.currentTarget).direction === "rtl") {
		if (side === "right") side = "left";
		else if (side === "left") side = "right";
	}
	const reason = BUTTON_OPEN_KEYS[side]?.[event.key];
	if (!reason) return;
	event.preventDefault();
	menu.openFromButton(reason);
}

export function menu_item_click(menu: MenuController, event: MenuElementMouseEvent, hideOnClick: boolean) {
	// A submenu item opens its submenu instead. Its MenuButton handles the click.
	if (event.defaultPrevented || !hideOnClick || event.currentTarget.hasAttribute("aria-haspopup")) return;
	// A link opened in a new tab (Ctrl or Cmd) or downloaded (Alt) keeps the menu open, like Ariakit.
	const modified = event.ctrlKey || event.metaKey || event.altKey;
	if (modified && event.currentTarget.tagName === "A") return;
	menu.closeAll("select");
}

export function menu_trigger_context_menu(menu: MenuController, event: MenuElementMouseEvent) {
	if (event.defaultPrevented || event.shiftKey) return;
	event.preventDefault();
	// Chromium also sends a contextmenu event for Shift+F10 and the ContextMenu key, with `button` -1.
	// Its position is not the pointer, so open it like the key does.
	const keyboard = event.button === -1;
	menu.openAt(event.currentTarget, keyboard ? null : { x: event.clientX, y: event.clientY });
}

export function menu_trigger_key_down(menu: MenuController, event: MenuElementKeyEvent) {
	if (event.defaultPrevented || (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10"))) return;
	event.preventDefault();
	menu.openAt(event.currentTarget, null);
}
