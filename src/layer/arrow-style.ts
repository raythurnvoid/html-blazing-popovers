import type { placement_side } from "./placement.ts";

// The React and the Svelte arrow both use this file. It has no framework import.

/*
 * Copyright 2017 Palantir Technologies, Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 * Modifications Copyright 2019 - present by Diego Haz.
 *
 * Extracted the SVG path and made the tip more angled.
 *
 * Copied from Ariakit: packages/ariakit-react-components/src/popover/popover-arrow-path.ts
 * Changed here: only the name of the constant.
 */
export const ARROW_PATH =
	"M23 27.8C24.1 29 26.4 30 28 30H30H0H2C3.7 30 5.9 29 7 27.8L14 20.6C14.7 19.8 15.3 19.8 16 20.6L23 27.8Z";

// The SVG path is drawn in a 30 by 30 box.
const VIEW_SIZE = 30;

/**
 * Replace every character inside parentheses with a space. Then length matching and comma splitting
 * cannot pick up numbers or commas from color functions such as rgb() or oklch(). The indexes still
 * match the original text.
 */
function mask_parentheses(text: string) {
	let masked = "";
	let depth = 0;
	for (const char of text) {
		if (char === "(") depth += 1;
		if (char === ")") depth = Math.max(0, depth - 1);
		masked += depth > 0 && char !== "(" ? " " : char;
	}
	return masked;
}

// A ring is a box-shadow part with zero x, y, and blur, and a positive spread.
const RING_LENGTHS = /(?:^|\s)0(?:px)?\s+0(?:px)?\s+0(?:px)?\s+((?:\d*\.)?\d+)px(?=\s|$)/;

/**
 * Find the first box-shadow part that draws a ring, like Tailwind ring utilities, and return its
 * width and color. Copied in spirit from Ariakit's getRing.
 */
function get_ring(style: CSSStyleDeclaration) {
	const boxShadow = style.getPropertyValue("box-shadow");
	if (!boxShadow || boxShadow === "none") return;

	const masked = mask_parentheses(boxShadow);
	let start = 0;
	// Split on top-level commas only. rgb(59, 130, 246) has commas of its own, but they are masked.
	for (let index = 0; index <= masked.length; index += 1) {
		if (index !== masked.length && masked[index] !== ",") continue;
		const segment = boxShadow.slice(start, index);
		const match = masked.slice(start, index).match(RING_LENGTHS);
		start = index + 1;
		const width = match?.[1] ? Number.parseFloat(match[1]) : 0;
		// A zero spread is a placeholder, not a ring.
		if (!match || !width) continue;

		const lengthsStart = match.index ?? 0;
		const rest = `${segment.slice(0, lengthsStart)} ${segment.slice(lengthsStart + match[0].length)}`;
		const color = rest.replace(/\binset\b/g, " ").trim();
		return { width, color };
	}
	return;
}

/**
 * Tell the positioner around `node` how big the arrow is, so it adds half of it to the gap.
 * Return a function that takes it back.
 */
export function arrow_style_set_size(node: HTMLElement | null, size: number) {
	const host = node?.closest<HTMLElement>(".np-ArrowHost");
	host?.style.setProperty("--np-ArrowHost-arrow-size", `${size}px`);
	return () => {
		host?.style.removeProperty("--np-ArrowHost-arrow-size");
	};
}

/**
 * Read the content's background and border, or its ring box-shadow, and paint the arrow with them.
 */
export function arrow_style_set_colors(args: {
	node: HTMLElement | null;
	side: ReturnType<typeof placement_side>;
	size: number;
	borderWidth: number | undefined;
}) {
	const { node, side, size, borderWidth } = args;

	const host = node?.closest<HTMLElement>(".np-ArrowHost");
	const content = host && [...host.children].find((child) => child.contains(node!));
	if (!node || !content) return;

	const computed = content.ownerDocument.defaultView!.getComputedStyle(content);
	const fill = computed.getPropertyValue("background-color") || "none";
	const borderColor = computed.getPropertyValue(`border-${side}-color`) || "none";
	const border = Number.parseFloat(computed.getPropertyValue(`border-${side}-width`)) || 0;
	// A ring sits outside the box, so the arrow base does not overlap it. A border is inside the box.
	const ring = borderWidth === undefined && !border ? get_ring(computed) : undefined;
	const stroke = ring ? ring.color || computed.getPropertyValue("color") || "none" : borderColor;
	const width = borderWidth ?? (ring ? Math.ceil(ring.width) : Math.ceil(border));

	node.style.setProperty("--np-Arrow-fill", fill);
	node.style.setProperty("--np-Arrow-stroke", stroke);
	node.style.setProperty("--np-Arrow-border", `${border}px`);
	// The stroke is drawn in the 30px view box, and half of it is masked away.
	node.style.setProperty("--np-Arrow-stroke-width", `${width * 2 * (VIEW_SIZE / size)}`);
	node.toggleAttribute("data-ring", !!ring);
}
