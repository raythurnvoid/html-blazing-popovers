<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";
	import { ARROW_PATH, arrow_style_set_colors, arrow_style_set_size } from "../../layer/arrow-style.ts";
	import type { placement_side } from "../../layer/placement.ts";
	import "../../layer/arrow.css";

	type LayerArrowProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
		size: number;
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
</script>

<!--
@component
The Svelte version of `LayerArrow` in `src/layer/arrow.tsx`. It must sit inside the content of a
positioner with the class `np-ArrowHost` that sets `--np-Arrow-anchor` and `--np-Arrow-box`.
-->
<script lang="ts">
	const { class: className, size, borderWidth, open, side, ...rest }: LayerArrowProps = $props();
	const maskId = $props.id();
	let element = $state<HTMLDivElement | null>(null);

	// The host adds half the arrow size to the gap, so the tip reaches toward the anchor.
	$effect(() => arrow_style_set_size(element, size));

	$effect(() => {
		if (open) arrow_style_set_colors({ node: element, side, size, borderWidth });
	});
</script>

<div {...rest} bind:this={element} aria-hidden="true" class={["np-Arrow", className]} style:--np-Arrow-size="{size}px">
	<svg display="block" viewBox="0 0 30 30">
		<!-- This path paints the content background under the border stroke, like an HTML border. -->
		<path
			class="np-Arrow-underlay"
			fill="none"
			style:stroke="var(--np-Arrow-fill)"
			d={ARROW_PATH}
			mask="url(#{maskId})"
		/>
		<path fill="none" d={ARROW_PATH} mask="url(#{maskId})" />
		<path stroke="none" d={ARROW_PATH} />
		<mask id={maskId} maskUnits="userSpaceOnUse">
			<rect x="-15" y="0" width="60" height="30" fill="white" stroke="black" />
		</mask>
	</svg>
</div>
