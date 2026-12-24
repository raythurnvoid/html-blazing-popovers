import { mount, unmount } from "svelte";
import type { Attachment } from "svelte/attachments";
import { on } from "svelte/events";
import { createSubscriber } from "svelte/reactivity";
import { createTooltipAnchor, TOOLTIP_ANCHOR_EVENTS } from "../../tooltip/tooltip-anchor.ts";
import { createTooltip } from "../../tooltip/tooltip-controller.ts";
import { TOOLTIP_CONTEXT } from "./tooltip-context.ts";
import TooltipTextContent from "./tooltip-text.svelte";
import type { TooltipText, TooltipTextOptions } from "./tooltip-types.ts";

type TextTooltip = ReturnType<typeof createTextTooltip>;

// One tooltip per element, so a changed text reaches the tooltip that is open.
const text_tooltips = new WeakMap<HTMLElement, TextTooltip>();

function split_options(options: TooltipTextOptions) {
	const {
		placement = "top",
		timeout = 500,
		skipTimeout = 300,
		consumeEscape = true,
		closeOnPress = false,
		showOnHover = true,
		showOnFocus = true,
		...tooltipProps
	} = options;

	return {
		provider: { placement, timeout, skipTimeout, consumeEscape, closeOnPress, open: undefined, setOpen: undefined },
		showOnHover,
		showOnFocus,
		tooltipProps,
	};
}

/**
 * The tooltip of one element. While idle it has two listeners and nothing else, so a long list of
 * elements stays cheap. The first hover or focus makes the rest.
 */
function createTextTooltip(anchor: HTMLElement) {
	let content: TooltipText;
	let options = split_options({});
	// Updates the open content after a new text or new options. No runes: Vite's dependency optimizer cannot
	// read types in a `.svelte.ts` file of a package.
	let update: (() => void) | undefined;
	const subscribe = createSubscriber((nextUpdate) => {
		update = nextUpdate;
	});
	let controller: ReturnType<typeof createTooltip> | undefined;
	let removes: Array<() => void> = [];
	// The attachment runs again for a changed text: first its cleanup, then the new call.
	let users = 0;

	const readText = () => (typeof content === "function" ? content(anchor) : content);

	function start(firstEvent: Event) {
		for (const remove of removes) remove();

		const tooltip = createTooltip(options.provider);
		controller = tooltip;
		const handleAnchorEvent = createTooltipAnchor(tooltip);
		const handle = (event: Event) => {
			const { showOnHover, showOnFocus } = options;
			handleAnchorEvent(event, {
				// Unlike TooltipAnchor, it never adds a tab stop. An element that takes focus shows the tooltip on focus.
				focusable: true,
				disabled: false,
				showOnHover: () =>
					(typeof showOnHover === "function" ? showOnHover(event as PointerEvent) : showOnHover) && !!readText(),
				showOnFocus: () => (typeof showOnFocus === "function" ? showOnFocus() : showOnFocus) && !!readText(),
			});
		};
		removes = TOOLTIP_ANCHOR_EVENTS.map((name) => on(anchor, name, handle));

		let mounted: Record<string, unknown> | undefined;
		tooltip.subscribe(() => {
			const { open } = tooltip.getSnapshot();
			if (open && !mounted) {
				mounted = mount(TooltipTextContent, {
					// Everything outside an open modal dialog is inert, so the content goes into the dialog.
					// Next to the anchor, the text could become a part of a label or of a button's name.
					target: anchor.closest("dialog, [popover]") ?? anchor.ownerDocument.body,
					context: new Map([[TOOLTIP_CONTEXT, tooltip]]),
					props: {
						get text() {
							subscribe();
							return readText() ?? "";
						},
						get tooltipProps() {
							subscribe();
							return options.tooltipProps;
						},
					},
				});
			} else if (!open && mounted) {
				void unmount(mounted);
				mounted = undefined;
			}
		});
		tooltip.registerAnchor(anchor, null);
		handle(firstEvent);
	}

	removes = [on(anchor, "pointerenter", start), on(anchor, "focus", start)];

	return {
		attach(nextContent: TooltipText, nextOptions: TooltipTextOptions) {
			users += 1;
			content = nextContent;
			options = split_options(nextOptions);
			controller?.configure(options.provider);
			update?.();

			return () => {
				users -= 1;
				queueMicrotask(() => {
					if (users) return;
					text_tooltips.delete(anchor);
					for (const remove of removes) remove();
					controller?.request(false);
					controller?.destroy();
				});
			};
		},
	};
}

/**
 * A plain text tooltip on an element that is already there, as short as `title="..."`.
 *
 * Give it a function to read the text from the element at that moment, for example to show a text only
 * while the layout cuts it. Without a text, no tooltip opens.
 *
 * The tooltip is only for the eyes. Give an icon button its own `aria-label`.
 *
 * @example
 * ```svelte
 * <button {@attach tooltip("Save the file")}>Save</button>
 * <button {@attach tooltip(saving ? "Saving" : null, { placement: "bottom", class: "tip" })}>Save</button>
 * ```
 */
export function tooltip(text: TooltipText, options: TooltipTextOptions = {}): Attachment<HTMLElement> {
	return (anchor) => {
		const textTooltip = text_tooltips.get(anchor) ?? createTextTooltip(anchor);
		text_tooltips.set(anchor, textTooltip);
		return textTooltip.attach(text, options);
	};
}
