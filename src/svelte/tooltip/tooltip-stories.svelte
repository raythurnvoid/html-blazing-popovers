<script lang="ts">
	import { PLACEMENTS } from "../../layer/placement.ts";
	import "../../tooltip/tooltip.stories.css";
	import {
		tooltip,
		Tooltip,
		TooltipAnchor,
		TooltipArrow,
		TooltipProvider,
		type TooltipProviderProps,
	} from "./tooltip.ts";

	const { story }: { story: string } = $props();

	// Shows each setOpen call, so tests can check that it runs even when the parent ignores it.
	let requests = $state<string[]>([]);
	const onRequest = (open: boolean) => requests.push(open ? "open" : "closed");

	// Update the parent and the anchor every 50ms. The hover timer must not start again.
	let count = $state(0);
	$effect(() => {
		if (story !== "rerender") return;
		const interval = setInterval(() => (count += 1), 50);
		return () => clearInterval(interval);
	});

	let open = $state(true);
	let mode = $state<"open" | "closed" | "uncontrolled">("open");
	let hint = $state("hint-a");
	let disabled = $state(false);
	let focusable = $state(true);
	let name = $state("a");
	let all = $state(false);
	let expanded = $state(false);
	let skipFocus = $state(false);
	let dialog = $state<HTMLDialogElement>();
	let popover = $state<HTMLDivElement>();
	let text = $state<string | null>("Save the file");
	let shown = $state(true);
	let presses = $state(0);
</script>

<!-- One button with one tooltip, the shape most stories need. -->
{#snippet tip({
	label,
	tip,
	arrow = true,
	...provider
}: Omit<TooltipProviderProps, "children"> & { label: string; tip: string; arrow?: boolean })}
	<TooltipProvider {...provider}>
		{@render button(label)}
		<Tooltip class="story-Tooltip">
			{tip}{#if arrow}<TooltipArrow />{/if}
		</Tooltip>
	</TooltipProvider>
{/snippet}

{#snippet button(label: string)}
	<TooltipAnchor>
		{#snippet render(props)}
			<button type="button" {...props}>{label}</button>
		{/snippet}
	</TooltipAnchor>
{/snippet}

{#snippet requestLog()}
	<output data-testid="requests">{requests.join(",")}</output>
{/snippet}

<!-- #region basics -->
{#if story === "hover-delay"}
	<div class="story-row">
		{@render tip({ label: "Save", tip: "Save the file", placement: "bottom" })}
		<button type="button">Other</button>
	</div>
{:else if story === "focus-open"}
	<div class="story-row">
		<button type="button">Before</button>
		{@render tip({ label: "Save", tip: "Save the file" })}
		<input aria-label="Name" />
		<button type="button">After</button>
	</div>
{:else if story === "two-tips"}
	<div class="story-row">
		{@render tip({ label: "Save", tip: "Save the file", placement: "bottom" })}
		{@render tip({ label: "Share", tip: "Share the file", placement: "bottom" })}
		<button type="button">Plain</button>
	</div>
{:else if story === "shared-anchors"}
	<TooltipProvider placement="bottom">
		<div class="story-row" style:gap="120px">
			{@render button("First")}
			{@render button("Second")}
		</div>
		<Tooltip class="story-Tooltip">
			One tooltip, two anchors
			<TooltipArrow />
		</Tooltip>
	</TooltipProvider>
{:else if story === "interactive-content"}
	<div class="story-row">
		<TooltipProvider placement="bottom">
			{@render button("Save")}
			<Tooltip class="story-Tooltip">
				Save the file. <a href="#docs">Docs</a>
				<TooltipArrow />
			</Tooltip>
		</TooltipProvider>
		<button type="button">After</button>
	</div>
{:else if story === "rerender"}
	<TooltipProvider placement="bottom">
		<TooltipAnchor data-count={count}>
			{#snippet render(props)}
				<button type="button" {...props}>Save</button>
			{/snippet}
		</TooltipAnchor>
		<Tooltip class="story-Tooltip">Rendered {count} times</Tooltip>
	</TooltipProvider>
	<!-- #endregion basics -->

	<!-- #region controlled -->
{:else if story === "controlled-closed"}
	{@render requestLog()}
	{@render tip({ label: "Save", tip: "Save the file", open: false, setOpen: onRequest })}
{:else if story === "controlled-open"}
	<div class="story-row">
		{@render requestLog()}
		{@render tip({ label: "Save", tip: "Save the file", open: true, setOpen: onRequest })}
		<button type="button">Other</button>
		{@render tip({ label: "Share", tip: "Share the file", placement: "bottom" })}
	</div>
{:else if story === "controlled-dismiss"}
	<div class="story-row">
		<output data-testid="state">{open ? "open" : "closed"}</output>
		{@render tip({ label: "Save", tip: "Save the file", open, setOpen: (value) => (open = value) })}
		<button type="button" onclick={() => (open = true)}>Reopen</button>
	</div>
{:else if story === "controlled-switch"}
	<div class="story-row">
		{@render tip({
			label: "Save",
			tip: "Save the file",
			placement: "bottom",
			open: mode === "uncontrolled" ? undefined : mode === "open",
		})}
		<select aria-label="Mode" bind:value={mode}>
			<option value="open">open</option>
			<option value="closed">closed</option>
			<option value="uncontrolled">uncontrolled</option>
		</select>
	</div>
	<!-- #endregion controlled -->

	<!-- #region accessibility -->
{:else if story === "described"}
	<div class="story-row">
		<p id="hint-a">Hint A</p>
		<p id="hint-b">Hint B</p>
		<TooltipProvider open>
			<TooltipAnchor aria-describedby={hint}>
				{#snippet render(props)}
					<button type="button" {...props}>Save</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Save the file</Tooltip>
		</TooltipProvider>
		<button type="button" onclick={() => (hint = hint === "hint-a" ? "hint-b" : "hint-a")}>Swap hint</button>
	</div>
{:else if story === "custom-id"}
	<TooltipProvider>
		{@render button("Save")}
		<Tooltip id="save-tip" class="story-Tooltip">Save the file</Tooltip>
	</TooltipProvider>
{:else if story === "disabled"}
	<div class="story-row">
		<button type="button">Before</button>
		<TooltipProvider>
			<TooltipAnchor disabled>
				{#snippet render(props)}
					<button type="button" {...props}>Delete</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">You cannot delete this</Tooltip>
		</TooltipProvider>
		<TooltipProvider>
			<TooltipAnchor disabled>
				{#snippet render(props)}
					<span {...props}>Archived</span>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Archived items are read-only</Tooltip>
		</TooltipProvider>
		<TooltipProvider>
			<TooltipAnchor disabled tabindex={0}>
				{#snippet render(props)}
					<span {...props}>Due</span>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Paid plans have no amount due</Tooltip>
		</TooltipProvider>
		<TooltipProvider>
			<TooltipAnchor disabled>
				{#snippet render(props)}
					<a href="#docs" {...props}>Docs</a>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Docs are offline</Tooltip>
		</TooltipProvider>
		<button type="button">After</button>
	</div>
{:else if story === "not-focusable"}
	<div class="story-row">
		<button type="button">Before</button>
		<!-- Hover shows the tip, but Tab skips it. -->
		<TooltipProvider>
			<TooltipAnchor focusable={false} class="story-hit-area" aria-hidden="true" data-testid="hit-area" />
			<Tooltip class="story-Tooltip">Drag to move</Tooltip>
		</TooltipProvider>
		<TooltipProvider>
			<TooltipAnchor focusable={false}>
				{#snippet render(props)}
					<button type="button" {...props}>Pinned</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Focus does not show this</Tooltip>
		</TooltipProvider>
		<button type="button">After</button>
	</div>
{:else if story === "toggle-disabled"}
	<div class="story-row">
		<TooltipProvider>
			<TooltipAnchor {disabled} {focusable}>
				{#snippet render(props)}
					<span {...props}>Label</span>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">A span gets tabindex 0 only while it can take focus</Tooltip>
		</TooltipProvider>
		<button type="button" onclick={() => (disabled = !disabled)}>{disabled ? "Enable" : "Disable"}</button>
		<button type="button" onclick={() => (focusable = !focusable)}>{focusable ? "Not focusable" : "Focusable"}</button>
	</div>
	<!-- #endregion accessibility -->

	<!-- #region render -->
{:else if story === "render-forms"}
	<div class="story-row">
		<TooltipProvider>
			<TooltipAnchor class="story-default-anchor">Default div</TooltipAnchor>
			<Tooltip class="story-Tooltip">Wrapped in a div</Tooltip>
		</TooltipProvider>
		<TooltipProvider>
			<TooltipAnchor
				class="from-anchor"
				style="padding: 4px"
				onclick={() => document.body.setAttribute("data-clicked", "anchor")}
			>
				{#snippet render(props)}
					<!-- A snippet joins the values itself. An attribute after the spread wins. -->
					<button
						type="button"
						{...props}
						class={[props.class, "from-element"]}
						style="{props.style}; margin: 2px; anchor-name: --mine"
						onclick={(event) => {
							document.body.setAttribute("data-clicked-element", "yes");
							props.onclick?.(event);
						}}
					>
						Element
					</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Props merged into the element</Tooltip>
		</TooltipProvider>
		<TooltipProvider>
			{@render button("Function")}
			<Tooltip class="story-Tooltip">Props passed to the function</Tooltip>
		</TooltipProvider>
	</div>
{:else if story === "keep-mounted"}
	<TooltipProvider>
		{@render button("Save")}
		<Tooltip class="story-Tooltip" unmountOnHide={false}>Save the file</Tooltip>
	</TooltipProvider>
{:else if story === "portal-ignored"}
	<div style:overflow="hidden" style:width="120px" style:height="40px" style:transform="translateZ(0)">
		<TooltipProvider placement="bottom">
			{@render button("Save")}
			<Tooltip class="story-Tooltip">The top layer escapes overflow and transforms</Tooltip>
		</TooltipProvider>
	</div>
{:else if story === "ref-swap"}
	<!-- An attachment on the component does the job of React's ref. It runs again when `name` changes. -->
	<div class="story-row">
		<TooltipProvider open placement="bottom">
			<TooltipAnchor
				{@attach () => {
					document.body.setAttribute("data-anchor-ref", name);
				}}
			>
				{#snippet render(props)}
					<button type="button" {...props}>Save</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip
				{@attach () => {
					document.body.setAttribute("data-tooltip-ref", name);
				}}
				class="story-Tooltip"
			>
				Save the file
			</Tooltip>
		</TooltipProvider>
		<button type="button" onclick={() => (name = name === "a" ? "b" : "a")}>Swap ref</button>
	</div>
	<!-- #endregion render -->

	<!-- #region placement -->
{:else if story === "placements"}
	<div>
		<label><input type="checkbox" bind:checked={all} /> Show all</label>
		<div class="story-grid">
			{#each PLACEMENTS as placement (placement)}
				{@render tip({ label: placement, tip: placement, placement, open: all || undefined })}
			{/each}
		</div>
	</div>
{:else if story === "flips"}
	<div class="story-corner" style:top="4px" style:left="4px">
		{@render tip({ label: "Top left", tip: "Flipped below and slid right", placement: "top", open: true })}
	</div>
	<div class="story-corner" style:top="4px" style:right="4px">
		{@render tip({ label: "Top right", tip: "Flipped to the left side", placement: "right", open: true })}
	</div>
	<div class="story-corner" style:bottom="4px" style:left="4px">
		{@render tip({ label: "Bottom left", tip: "Flipped above", placement: "bottom-start", open: true })}
	</div>
	<div class="story-corner" style:bottom="4px" style:right="4px">
		{@render tip({ label: "Bottom right", tip: "Flipped above, end aligned", placement: "bottom-end", open: true })}
	</div>
	<!-- In RTL, right is the inline end, which is the physical left. -->
	<div class="story-corner" dir="rtl" style:top="120px" style:left="4px">
		{@render tip({ label: "RTL left edge", tip: "RTL flipped to the physical right", placement: "right", open: true })}
	</div>
	<!-- In RTL, top-start grows toward the physical left, so at the left edge it must flip. -->
	<div class="story-corner" dir="rtl" style:top="240px" style:left="4px">
		{@render tip({ label: "RTL start", tip: "RTL start flipped to grow right", placement: "top-start", open: true })}
	</div>
{:else if story === "rtl"}
	<div dir="rtl" class="story-grid">
		{@render tip({ label: "left", tip: "left", placement: "left", open: true })}
		{@render tip({ label: "right", tip: "right", placement: "right", open: true })}
		{@render tip({ label: "top-start", tip: "top-start", placement: "top-start", open: true })}
		{@render tip({ label: "bottom-end", tip: "bottom-end", placement: "bottom-end", open: true })}
	</div>
{:else if story === "arrows"}
	<div class="story-grid">
		{#each [12, 16, 24] as size (size)}
			<TooltipProvider open placement="bottom">
				{@render button(`Size ${size}`)}
				<Tooltip class="story-Tooltip story-Tooltip-thick">
					Size {size}
					<TooltipArrow {size} data-testid="arrow-{size}" />
				</Tooltip>
			</TooltipProvider>
		{/each}
		<TooltipProvider open placement="top" timeout={0}>
			{@render button("Light")}
			<Tooltip class="story-Tooltip story-Tooltip-light" gutter={4}>
				Light theme
				<TooltipArrow data-testid="arrow-light" />
			</Tooltip>
		</TooltipProvider>
	</div>
{:else if story === "arrow-aim"}
	<div class="story-grid">
		<!-- A small anchor under a wide tooltip. The arrow points at the anchor, not at a corner. -->
		<TooltipProvider open placement="bottom-start">
			<TooltipAnchor class="story-small-anchor">
				{#snippet render(props)}
					<button type="button" {...props}>S</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">
				The arrow points at the small anchor
				<TooltipArrow data-testid="arrow-small" />
			</Tooltip>
		</TooltipProvider>
		<!-- A wide anchor with a short tooltip. The arrow stays inside the tooltip box. -->
		<TooltipProvider open placement="top-start">
			<TooltipAnchor class="story-wide-anchor">
				{#snippet render(props)}
					<button type="button" {...props}>Wide anchor</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">
				Short
				<TooltipArrow data-testid="arrow-wide" />
			</Tooltip>
		</TooltipProvider>
		<TooltipProvider open placement="right-end">
			{@render button("Side")}
			<Tooltip class="story-Tooltip">
				A tall tooltip
				<br />
				on two lines
				<TooltipArrow data-testid="arrow-side" />
			</Tooltip>
		</TooltipProvider>
	</div>
{:else if story === "arrow-ring"}
	<div class="story-grid">
		<TooltipProvider open placement="bottom">
			{@render button("Ring")}
			<Tooltip class="story-Tooltip story-Tooltip-ring">
				A ring box-shadow, no border
				<TooltipArrow data-testid="arrow-ring" />
			</Tooltip>
		</TooltipProvider>
	</div>
{:else if story === "arrow-fallback"}
	<div class="story-grid">
		<!-- A transform makes the content the arrow's containing block, so anchor() cannot reach the
		   trigger. The arrow then sits centered on the requested side. -->
		<TooltipProvider open placement="top-start">
			{@render button("Transformed")}
			<Tooltip class="story-Tooltip" style="transform: translateX(0)">
				A transform on the content
				<TooltipArrow data-testid="arrow-transformed" />
			</Tooltip>
		</TooltipProvider>
	</div>
	<!-- #endregion placement -->

	<!-- #region pointer -->
{:else if story === "hoverable"}
	<div class="story-row">
		{@render tip({ label: "Save", tip: "Move the pointer here and select this text", placement: "bottom" })}
		<button type="button">Other</button>
	</div>
{:else if story === "not-interactive"}
	<!-- Like two list rows: the tip under the first row must not catch the pointer on its way down. -->
	<div class="story-column">
		<TooltipProvider placement="bottom" timeout={0}>
			{@render button("Row 1")}
			<Tooltip class="story-Tooltip" interactive={false}>The pointer passes through this tooltip</Tooltip>
		</TooltipProvider>
		<button type="button">Row 2</button>
	</div>
{:else if story === "show-on-hover"}
	<div class="story-row">
		<!-- Like a menu button: skip hover while its menu is open. -->
		<TooltipProvider placement="bottom" timeout={0}>
			<TooltipAnchor showOnHover={() => !expanded}>
				{#snippet render(props)}
					<button type="button" {...props} aria-expanded={expanded} onclick={() => (expanded = !expanded)}>
						Menu
					</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Open the menu</Tooltip>
		</TooltipProvider>
		<button type="button">Other</button>
	</div>
{:else if story === "show-on-focus"}
	<div class="story-row">
		<label><input type="checkbox" bind:checked={skipFocus} /> Skip focus</label>
		<button type="button">Before</button>
		<TooltipProvider placement="bottom">
			<TooltipAnchor showOnFocus={() => !skipFocus}>
				{#snippet render(props)}
					<button type="button" {...props}>Save</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Save the file</Tooltip>
		</TooltipProvider>
	</div>
{:else if story === "close-on-press"}
	<div class="story-row">
		<button type="button">Before</button>
		{@render tip({ label: "Save", tip: "Save the file", placement: "bottom", closeOnPress: true })}
	</div>
{:else if story === "prevent-default"}
	<div class="story-row">
		<TooltipProvider placement="bottom">
			<TooltipAnchor onpointermove={(event) => event.preventDefault()} onkeydown={(event) => event.preventDefault()}>
				{#snippet render(props)}
					<button type="button" {...props}>Quiet</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Quiet tip</Tooltip>
		</TooltipProvider>
		{@render tip({ label: "Save", tip: "Save the file", placement: "bottom" })}
	</div>
{:else if story === "own-element"}
	<div class="story-row">
		<TooltipProvider placement="bottom">
			<TooltipAnchor>
				{#snippet render(props)}
					<button type="button" aria-label="Locked" disabled {...props}>
						<svg width="24" height="24" fill="currentColor"><rect width="24" height="24" /></svg>
					</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Locked by the owner</Tooltip>
		</TooltipProvider>
		<TooltipProvider placement="bottom" closeOnPress>
			<TooltipAnchor>
				{#snippet render(props)}
					<button type="button" onpointerdown={() => (presses += 1)} {...props}>Press</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Press it</Tooltip>
		</TooltipProvider>
		<TooltipProvider placement="bottom" closeOnPress>
			<TooltipAnchor>
				{#snippet render(props)}
					<button type="button" {...props} onpointerdown={() => (presses += 1)}>Press too</button>
				{/snippet}
			</TooltipAnchor>
			<Tooltip class="story-Tooltip">Press it too</Tooltip>
		</TooltipProvider>
		<span>Presses: {presses}</span>
	</div>
{:else if story === "scroll-container"}
	<div class="story-scroll" data-testid="scroller">
		{#each { length: 12 }, index (index)}
			<span class="story-scroll-item">
				{@render tip({ label: `Item ${index + 1}`, tip: `Item ${index + 1}`, placement: "right" })}
			</span>
		{/each}
	</div>
{:else if story === "many-rows"}
	<div class="story-rows">
		{#each { length: 1000 }, index (index)}
			<TooltipProvider placement="right">
				<TooltipAnchor class="story-rows-item">
					{#snippet render(props)}
						<button type="button" {...props}>Row {index + 1}</button>
					{/snippet}
				</TooltipAnchor>
				<Tooltip class="story-Tooltip">Row {index + 1}</Tooltip>
			</TooltipProvider>
		{/each}
	</div>
	<!-- #endregion pointer -->

	<!-- #region layers -->
{:else if story === "in-dialog"}
	<button type="button" onclick={() => dialog?.showModal()}>Open dialog</button>
	<dialog bind:this={dialog} aria-label="Settings">
		<p>Escape closes the tooltip first, then the dialog.</p>
		{@render tip({ label: "Save", tip: "Save the settings", placement: "bottom" })}
	</dialog>
{:else if story === "escape-passes-through"}
	<button type="button" onclick={() => dialog?.showModal()}>Open dialog</button>
	<dialog bind:this={dialog} aria-label="Settings">
		<p>One Escape closes the tooltip and the dialog.</p>
		{@render tip({ label: "Save", tip: "Save the settings", placement: "bottom", consumeEscape: false })}
	</dialog>
	<!-- #endregion layers -->

	<!-- #region tooltip() -->
{:else if story === "text"}
	<div class="story-row">
		<button type="button" {@attach tooltip(text, { placement: "bottom", class: "story-Tooltip" })}>Save</button>
		<span {@attach tooltip("Not a tab stop", { class: "story-Tooltip" })}>Label</span>
		{#if shown}
			<button type="button" {@attach tooltip("Going away", { class: "story-Tooltip" })}>Remove</button>
		{/if}
		<!-- The tests press these from a script, so the pointer stays on the anchor. -->
		<button type="button" onclick={() => (text = "Saving the file")}>Change text</button>
		<button type="button" onclick={() => (text = null)}>Clear text</button>
		<button type="button" onclick={() => (shown = false)}>Take away</button>
	</div>
{:else if story === "text-in-layers"}
	<button type="button" onclick={() => dialog?.showModal()}>Open dialog</button>
	<dialog bind:this={dialog} aria-label="Settings">
		<label>
			Name
			<!-- The dialog puts the focus here when it opens. -->
			<input {@attach tooltip("Your full name", { placement: "bottom", class: "story-Tooltip", showOnFocus: false })} />
		</label>
		<button type="button" onclick={() => popover?.showPopover()}>Open popover</button>
		<div bind:this={popover} popover="manual" role="group" aria-label="More">
			<button type="button" {@attach tooltip("Share the file", { placement: "bottom", class: "story-Tooltip" })}>
				Share
			</button>
		</div>
	</dialog>
{:else if story === "text-cut"}
	<div class="story-column">
		{#each ["Short", "A long name that does not fit into the box"] as value (value)}
			<div
				style:width="120px"
				style:overflow="hidden"
				style:text-overflow="ellipsis"
				style:white-space="nowrap"
				{@attach tooltip((anchor) => (anchor.scrollWidth > anchor.clientWidth ? anchor.textContent : null), {
					placement: "right",
					class: "story-Tooltip",
				})}
			>
				{value}
			</div>
		{/each}
	</div>
{:else if story === "text-many-rows"}
	<div class="story-rows">
		{#each { length: 1000 }, index (index)}
			<button
				type="button"
				class="story-rows-item"
				{@attach tooltip(`Row ${index + 1}`, { placement: "right", class: "story-Tooltip" })}
			>
				Row {index + 1}
			</button>
		{/each}
	</div>
	<!-- #endregion tooltip() -->
{/if}
