import type { ComboboxController } from "./combobox-controller.ts";

/**
 * The click rule of an option. The React and the Svelte components both use it, after the app's own
 * handler, so its preventDefault can stop it. Native events and React events both work.
 */
export function combobox_item_click<E extends Pick<Event, "defaultPrevented">>(
	combobox: ComboboxController,
	event: E,
	args: {
		value: string | undefined;
		setValueOnClick: boolean | ((event: E) => boolean);
		hideOnClick: boolean | ((event: E) => boolean) | undefined;
	},
) {
	const { value, setValueOnClick, hideOnClick } = args;

	if (event.defaultPrevented) return;
	const setText = typeof setValueOnClick === "function" ? setValueOnClick(event) : setValueOnClick;
	const hideRule = hideOnClick ?? value !== undefined;
	const hide = typeof hideRule === "function" ? hideRule(event) : hideRule;
	combobox.pick({ value, setValue: setText, hide });
}
