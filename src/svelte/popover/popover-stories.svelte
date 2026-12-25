<script lang="ts">
	import { PLACEMENTS } from "../../layer/placement.ts";
	import "../../popover/popover.stories.css";
	import { Menu, MenuButton, MenuItem, MenuProvider } from "../menu/menu.ts";
	import TipButton from "../story-tip-button.svelte";
	import { Tooltip, TooltipAnchor, TooltipProvider } from "../tooltip/tooltip.ts";
	import Pop from "./popover-stories-pop.svelte";
	import { Popover, PopoverDisclosure, PopoverDismiss, PopoverProvider } from "./popover.ts";

	const { story }: { story: string } = $props();

	const WIDE_TEXT =
		"A centered popover wider than the space next to its trigger. The browser shifts it into the viewport.";

	// Shows each setOpen call, so tests can check that it runs even when the parent ignores it.
	let requests = $state<string[]>([]);
	const onRequest = (open: boolean) => requests.push(open ? "open" : "closed");

	let open = $state(false);
	let refuseClose = $state(false);
	let all = $state(false);
	let value = $state("draft");
	let dialog = $state<HTMLDialogElement>();
	let hide = $state<"none" | "visibility" | "display">("none");
	let off = $state(false);
	let presses = $state(0);
	let used = $state(false);
	let timeOpen = $state(false);
	let rect = $state<{ x: number; y: number; width: number; height: number } | null>(null);
	let asking = $state(false);
</script>

{#snippet requestLog()}
	<output data-testid="requests">{requests.join(",")}</output>
{/snippet}

<!-- #region basics -->
{#if story === "basic"}
	<div class="story-row">
		<input aria-label="Before input" />
		<Pop label="Filters">
			<label>Name <input aria-label="Name" /></label>
			<button type="button">Apply</button>
		</Pop>
		<button type="button">After</button>
	</div>
{:else if story === "no-tabbable"}
	<div class="story-row">
		<Pop label="Info">Only text inside, so the content itself takes focus.</Pop>
		<button type="button">After</button>
	</div>
{:else if story === "autofocus"}
	<div class="story-row">
		<!-- Svelte's autofocus focuses on mount and writes no attribute, so use data-autofocus. -->
		<Pop label="Data autofocus">
			<button type="button">First</button>
			<input aria-label="Skipped" data-autofocus={false} />
			<input aria-label="Data target" data-autofocus={true} />
		</Pop>
		<Pop label="Attribute autofocus">
			<button type="button">First</button>
			<input aria-label="Attribute target" {@attach (node) => node.setAttribute("autofocus", "")} />
		</Pop>
	</div>
{:else if story === "strict-toggle"}
	<Pop label="Filters"><button type="button">Apply</button></Pop>
{:else if story === "disabled-trigger"}
	<div class="story-row">
		<PopoverProvider>
			<PopoverDisclosure>
				{#snippet render(props)}
					<button type="button" disabled title="Select text first" {...props}>Comment</button>
				{/snippet}
			</PopoverDisclosure>
			<Popover class="story-Popover" aria-label="Comment"><button type="button">Post</button></Popover>
		</PopoverProvider>
		<button type="button">After</button>
	</div>
	<!-- #endregion basics -->

	<!-- #region controlled -->
{:else if story === "controlled" || story === "strict-controlled"}
	<div class="story-row">
		{@render requestLog()}
		{#if story === "controlled"}
			<label><input type="checkbox" bind:checked={refuseClose} /> Refuse close</label>
		{/if}
		<PopoverProvider
			{open}
			setOpen={(next) => {
				onRequest(next);
				if (next || !refuseClose) open = next;
			}}
		>
			<PopoverDisclosure>Jobs</PopoverDisclosure>
			<Popover class="story-Popover" gutter={4} unmountOnHide aria-label="Jobs">
				<button type="button">Job 1</button>
				<button type="button" onclick={() => (open = false)}>Done</button>
			</Popover>
		</PopoverProvider>
		<button type="button">Outside</button>
	</div>
	<!-- #endregion controlled -->

	<!-- #region dismiss -->
{:else if story === "dismiss"}
	<div class="story-row">
		<Pop label="Default icon">
			<p>Close with the X.</p>
			<PopoverDismiss class="story-dismiss" />
		</Pop>
		<Pop label="Custom text">
			<button type="button">First</button>
			<PopoverDismiss>Close</PopoverDismiss>
		</Pop>
		<Pop label="Prevented">
			<PopoverDismiss onclick={(event) => event.preventDefault()}>Stay</PopoverDismiss>
		</Pop>
	</div>
	<!-- #endregion dismiss -->

	<!-- #region placement -->
{:else if story === "placements"}
	<div>
		<label><input type="checkbox" bind:checked={all} /> Show all</label>
		<div class="story-grid">
			{#each PLACEMENTS as placement (placement)}
				<Pop label={placement} {placement} open={all || undefined}>{placement}</Pop>
			{/each}
		</div>
	</div>
{:else if story === "flips"}
	<div class="story-corner" style:bottom="4px" style:left="200px">
		<Pop label="Bottom edge" placement="bottom" open>Flipped above</Pop>
	</div>
	<div class="story-corner" style:top="200px" style:right="4px">
		<Pop label="Right edge" placement="bottom-start" open>Flipped to end at the trigger</Pop>
	</div>
{:else if story === "overflow-padding"}
	<div class="story-corner" style:top="100px" style:right="4px">
		<Pop label="Default padding" open>{WIDE_TEXT}</Pop>
	</div>
	<div class="story-corner" style:top="300px" style:right="4px">
		<Pop label="No padding" overflowPadding={0} open>{WIDE_TEXT}</Pop>
	</div>
	<div class="story-corner" style:bottom="4px" style:left="100px">
		<Pop label="Right side" placement="right" open>{WIDE_TEXT}</Pop>
	</div>
{:else if story === "slide"}
	{#each ["right-start", "right-end", "bottom-start"] as const as placement (placement)}
		<PopoverProvider {placement}>
			<PopoverDisclosure class="story-corner story-slide-trigger">{placement}</PopoverDisclosure>
			<Popover class="story-Popover story-slide" gutter={8} slide aria-label={placement}>Slides</Popover>
		</PopoverProvider>
	{/each}
{:else if story === "anchor-rect"}
	<div class="story-row">
		<button type="button" onclick={() => (rect = { x: 100, y: 100, width: 40, height: 20 })}>Place A</button>
		<button type="button" onclick={() => (rect = { x: 300, y: 200, width: 0, height: 0 })}>Place B</button>
		<PopoverProvider
			placement="right-start"
			open={rect !== null}
			setOpen={(next) => {
				if (!next) rect = null;
			}}
		>
			<Popover class="story-Popover" gutter={8} aria-label="Place" getAnchorRect={() => rect}>
				<button type="button" data-testid="action">Action</button>
			</Popover>
		</PopoverProvider>
	</div>
{:else if story === "unmounted"}
	<!-- The usual Svelte shape: the whole popover is in the page only while something is selected. -->
	<div class="story-row">
		<button type="button" onclick={() => (rect = { x: 100, y: 100, width: 40, height: 20 })}>Select</button>
		<button type="button">Other</button>
		{#if rect}
			{@const place = rect}
			<PopoverProvider open setOpen={() => (rect = null)}>
				<Popover class="story-Popover" modal aria-label="Selected" getAnchorRect={() => place}>
					<button type="button" onclick={() => (rect = null)}>Done</button>
				</Popover>
			</PopoverProvider>
		{/if}
	</div>
	<!-- #endregion placement -->

	<!-- #region layers -->
{:else if story === "modal"}
	<div class="story-row" role="presentation" onmousedown={(event) => (used = event.defaultPrevented)}>
		<button type="button" onclick={() => (presses += 1)}>Outside</button>
		<output data-testid="presses">{presses}</output>
		<output data-testid="used">{used}</output>
		<PopoverProvider>
			<PopoverDisclosure>Event</PopoverDisclosure>
			<Popover class="story-Popover" gutter={4} modal aria-label="Event">
				<p>Details</p>
				<button type="button">Edit</button>
				<button type="button" onclick={() => dialog!.showModal()}>Send</button>
				<button type="button">Delete</button>
			</Popover>
		</PopoverProvider>
		<dialog bind:this={dialog} aria-label="Send updates?">
			<button type="button" onclick={() => dialog!.close()}>Cancel</button>
		</dialog>
	</div>
{:else if story === "modal-later"}
	<PopoverProvider setOpen={(next) => (open = next)}>
		<PopoverDisclosure>Event</PopoverDisclosure>
		<!-- Not modal yet in the moment it opens. -->
		<Popover class="story-Popover" gutter={4} modal={open} aria-label="Event">Details</Popover>
	</PopoverProvider>
{:else if story === "modal-layers"}
	<div class="story-row">
		<PopoverProvider setOpen={(next) => (open = next)}>
			<PopoverDisclosure>Event</PopoverDisclosure>
			<Popover class="story-Popover" gutter={4} modal aria-label="Event">
				<MenuProvider>
					<MenuButton>Color</MenuButton>
					<Menu gutter={4}><MenuItem>Red</MenuItem></Menu>
				</MenuProvider>
				<Pop label="Guests"><button type="button">Add</button></Pop>
				<PopoverProvider open={timeOpen} setOpen={(next) => (timeOpen = next)}>
					<PopoverDisclosure>Time</PopoverDisclosure>
					{#if timeOpen}
						<Popover class="story-Popover" gutter={4} aria-label="Time"><button type="button">Now</button></Popover>
					{/if}
				</PopoverProvider>
			</Popover>
		</PopoverProvider>
		<!-- Opens later, somewhere else on the page, and does not listen to a close. -->
		<PopoverProvider {open} placement="right">
			<PopoverDisclosure>Note</PopoverDisclosure>
			<Popover class="story-Popover" gutter={4} aria-label="Note">Saved</Popover>
		</PopoverProvider>
	</div>
{:else if story === "hide-on-escape"}
	<div class="story-row">
		<Pop
			label="Invite"
			hideOnEscape={() => {
				if (!asking) return true;
				asking = false;
				return false;
			}}
		>
			<button type="button" onclick={() => (asking = true)}>Accept</button>
			{#if asking}<p>This event or all events?</p>{/if}
		</Pop>
		<Pop label="Never" hideOnEscape={false}><button type="button">Stay</button></Pop>
	</div>
{:else if story === "tooltip-inside"}
	<div class="story-row">
		<PopoverProvider>
			<PopoverDisclosure>
				{#snippet render(props)}
					<TipButton tip="Open the jobs" {...props}>Jobs</TipButton>
				{/snippet}
			</PopoverDisclosure>
			<Popover class="story-Popover" gutter={4} aria-label="Jobs">
				<TipButton tip="Retry this job">Retry</TipButton>
			</Popover>
		</PopoverProvider>
		<button type="button">Outside</button>
	</div>
{:else if story === "nested"}
	<div class="story-row">
		<Pop label="Parent">
			<p>Parent text</p>
			<Pop label="Child" placement="right-start">
				<button type="button">Child action</button>
				<PopoverDismiss>Close child</PopoverDismiss>
			</Pop>
			<PopoverDismiss>Close parent</PopoverDismiss>
		</Pop>
		<button type="button">Outside</button>
	</div>
{:else if story === "parent-close-tooltip"}
	<!-- The content stays mounted (unmountOnHide false). A tooltip open inside it must still close.
	"Save later" closes on a timer, so no click or focus change closes the tooltip first. -->
	<div class="story-row">
		<Pop label="Link" {open} setOpen={(next) => (open = next)}>
			<TooltipProvider placement="bottom" timeout={0}>
				<TooltipAnchor focusable={false}>
					{#snippet render(props)}
						<span class="story-hint" {...props}>Hint</span>
					{/snippet}
				</TooltipAnchor>
				<Tooltip class="story-Tooltip">Paste a URL</Tooltip>
			</TooltipProvider>
			<button type="button" onclick={() => setTimeout(() => (open = false), 2000)}>Save later</button>
		</Pop>
		<button type="button">Outside</button>
	</div>
{:else if story === "escape-owner"}
	<Pop label="Search">
		<!-- Like a combobox: the first Escape clears the input and keeps the popover open. -->
		<input
			aria-label="Query"
			bind:value
			onkeydown={(event) => {
				if (event.key !== "Escape" || !value) return;
				event.preventDefault();
				value = "";
			}}
		/>
	</Pop>
{:else if story === "in-dialog"}
	<button type="button" onclick={() => dialog!.showModal()}>Open dialog</button>
	<dialog bind:this={dialog} aria-label="Settings">
		<p>Escape closes the popover first, then the dialog.</p>
		<Pop label="Options"><button type="button">Option</button></Pop>
	</dialog>
	<!-- #endregion layers -->

	<!-- #region mounting -->
{:else if story === "keep-mounted"}
	<div class="story-row">
		<Pop label="Kept">Kept in the DOM while closed</Pop>
		<Pop label="Unmounted" unmountOnHide>Removed from the DOM while closed</Pop>
	</div>
{:else if story === "hidden-container"}
	<!-- Like a toolbar that hides while its popover is open. The popover keeps its DOM parent, so it inherits. -->
	<div>
		<select aria-label="Hide" bind:value={hide}>
			<option value="none">none</option>
			<option value="visibility">visibility: hidden</option>
			<option value="display">display: none</option>
		</select>
		<div
			data-testid="container"
			style:visibility={hide === "visibility" ? "hidden" : undefined}
			style:display={hide === "display" ? "none" : undefined}
		>
			<Pop label="Link" open><button type="button">Save link</button></Pop>
		</div>
	</div>
{:else if story === "inert-container"}
	<!-- An app can turn off a toolbar with `hidden` and `inert` together. The button inside the popover
	turns it off without an outside click. -->
	<div>
		<div data-testid="container" hidden={off} inert={off}>
			<Pop label="Link"><button type="button" onclick={() => (off = true)}>Turn off the toolbar</button></Pop>
		</div>
		<button type="button" onclick={() => (off = false)}>Turn on the toolbar</button>
	</div>
{/if}
<!-- #endregion mounting -->
