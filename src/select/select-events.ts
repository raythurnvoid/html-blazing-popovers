import type { SelectController } from "./select-controller.ts";

// The event rules of the trigger and the options. The React and the Svelte components both use them, each
// after the app's own handler, so its preventDefault can stop them.

/**
 * The parts of an event that the rules read. Native events and React events both have them.
 */
type SelectElementEvent = Pick<Event, "defaultPrevented"> & { currentTarget: HTMLElement };

type SelectElementMouseEvent = SelectElementEvent & Pick<MouseEvent, "detail">;

function select_trigger_ignores(event: SelectElementEvent) {
	const target = event.currentTarget;
	return event.defaultPrevented || target.matches(":disabled") || target.getAttribute("aria-disabled") === "true";
}

export function select_trigger_click(select: SelectController, event: SelectElementMouseEvent) {
	if (select_trigger_ignores(event)) return;
	// A click from Enter or Space has no detail.
	select.toggle(event.detail === 0);
}

export function select_trigger_key_down(
	select: SelectController,
	event: SelectElementEvent,
	args: { nativeEvent: KeyboardEvent; typeahead: boolean },
) {
	const { nativeEvent, typeahead } = args;

	if (select_trigger_ignores(event)) return;
	select.handleTriggerKeyDown(nativeEvent, typeahead);
}

export function select_item_click<E extends SelectElementMouseEvent>(
	select: SelectController,
	event: E,
	args: {
		value: string;
		setValueOnClick: boolean | ((event: E) => boolean);
		hideOnClick: boolean | ((event: E) => boolean) | undefined;
	},
) {
	const { value, setValueOnClick, hideOnClick } = args;

	if (event.defaultPrevented) return;
	const pick = typeof setValueOnClick === "function" ? setValueOnClick(event) : setValueOnClick;
	const hideRule = hideOnClick ?? !select.isMultiple();
	const hide = typeof hideRule === "function" ? hideRule(event) : hideRule;
	if (pick) select.pick(value);
	if (hide) select.request(false, "select");
}
