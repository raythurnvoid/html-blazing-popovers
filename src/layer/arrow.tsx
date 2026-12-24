import { memo, useId, useLayoutEffect, useRef, type ComponentPropsWithRef, type CSSProperties } from "react";
import { cx, useFn, useForwardRefs } from "../react-utils.ts";
import { ARROW_PATH, arrow_style_set_colors, arrow_style_set_size } from "./arrow-style.ts";
import type { placement_side } from "./placement.ts";
import "./arrow.css";

// Adapted from Ariakit's PopoverArrow (MIT, Copyright (c) Diego Haz):
// packages/ariakit-react-components/src/popover/popover-arrow.tsx
// Changes: CSS anchor positioning places and rotates the arrow, and the colors are written to CSS
// variables instead of React state, so reading them does not render again.

/**
 * The class and the variables of a positioner that holds a `LayerArrow`.
 */
export type LayerArrowHost_ClassNames = "np-ArrowHost";

export type LayerArrowHost_CssVars = {
	"--np-Arrow-anchor": string;
	"--np-Arrow-box": string;
};

type LayerArrow_ClassNames = "np-Arrow" | "np-Arrow-underlay";

type LayerArrow_CssVars = {
	"--np-Arrow-size": string;
};

export type LayerArrowProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
	/**
	 * Width and height of the arrow box, in pixels. The visible tip is about a third of it.
	 */
	size: number;
	/**
	 * Stroke width. Read from the content's border, or from a ring box-shadow, when omitted.
	 */
	borderWidth: number | undefined;
	/**
	 * The owner's open state, from its snapshot. The colors are read again on each open.
	 */
	open: boolean;
	/**
	 * The side the owner asked for, from its snapshot. The border color is read on that side.
	 */
	side: ReturnType<typeof placement_side>;
};

/**
 * The arrow that `TooltipArrow` and `HovercardArrow` render. It must sit inside the content of a
 * positioner with the class `np-ArrowHost` that sets `--np-Arrow-anchor` (the anchor name) and
 * `--np-Arrow-box` (its own anchor name, see `arrow.css`).
 *
 * It points at the anchor's center and moves to the other side when the browser flips the layer.
 * It takes its fill and stroke from the content's background and border, or from a ring box-shadow.
 */
export const LayerArrow = memo(function LayerArrow(props: LayerArrowProps) {
	const { ref, className, style, size, borderWidth, open, side, ...rest } = props;
	const maskId = useId();
	const element = useRef<HTMLDivElement | null>(null);

	const setElement = useFn((node: HTMLDivElement) => {
		element.current = node;
		return () => {
			element.current = null;
		};
	});

	useForwardRefs(element, [ref]);

	// The host adds half the arrow size to the gap, so the tip reaches toward the anchor.
	useLayoutEffect(() => arrow_style_set_size(element.current, size), [size]);

	useLayoutEffect(() => {
		if (open) arrow_style_set_colors({ node: element.current, side, size, borderWidth });
	}, [open, side, size, borderWidth]);

	return (
		<div
			{...rest}
			ref={setElement}
			aria-hidden
			className={cx("np-Arrow" satisfies LayerArrow_ClassNames, className)}
			style={{ "--np-Arrow-size": `${size}px`, ...style } satisfies LayerArrow_CssVars as CSSProperties}
		>
			<svg display="block" viewBox="0 0 30 30">
				{/* This path paints the content background under the border stroke, like an HTML border. */}
				<path
					className={"np-Arrow-underlay" satisfies LayerArrow_ClassNames}
					fill="none"
					style={{ stroke: "var(--np-Arrow-fill)" }}
					d={ARROW_PATH}
					mask={`url(#${CSS.escape(maskId)})`}
				/>
				<path fill="none" d={ARROW_PATH} mask={`url(#${CSS.escape(maskId)})`} />
				<path stroke="none" d={ARROW_PATH} />
				<mask id={maskId} maskUnits="userSpaceOnUse">
					<rect x="-15" y="0" width="60" height="30" fill="white" stroke="black" />
				</mask>
			</svg>
		</div>
	);
});
