<script lang="ts">
	import "../../select/select.stories.css";
	import { Popover, PopoverDisclosure, PopoverProvider } from "../popover/popover.ts";
	import { Tooltip, TooltipAnchor, TooltipProvider } from "../tooltip/tooltip.ts";
	import FruitSearch from "./select-stories-fruit.svelte";
	import ModeSelect from "./select-stories-mode.svelte";
	import ThreadRow from "./select-stories-row.svelte";
	import {
		Select,
		SelectGroup,
		SelectGroupLabel,
		SelectItem,
		SelectLabel,
		SelectList,
		SelectPopover,
		SelectProvider,
		SelectSearch,
	} from "./select.ts";

	const { story }: { story: string } = $props();

	const MODES = ["Agent", "Ask", "Plan", "Review"];
	const LONG = Array.from({ length: 30 }, (_, index) => `Item ${String(index + 1).padStart(2, "0")}`);

	// Shows each setValue call, so tests can check what was picked and that nothing was picked by itself.
	let picks = $state<string[]>([]);
	const onPick = (value: string) => picks.push(value);

	let modes = $state(MODES);
	const colors = $state(["Red"]);
	let submits = $state(0);
	let chat = $state("Chat 2");
	let starred = $state<string[]>([]);
	let requests = $state<string[]>([]);
	let open = $state(false);
	let refuseClose = $state(false);
	let caretOpen = $state(true);
	let query = $state("");
	let dialog = $state<HTMLDialogElement>();
</script>

{#snippet log()}
	<output data-testid="picks">{picks.join(",")}</output>
{/snippet}

{#snippet options(names: readonly string[])}
	{#each names as name (name)}
		<SelectItem value={name} class="story-option">{name}</SelectItem>
	{/each}
{/snippet}

{#snippet color(name: string, disabled = false)}
	<SelectItem value={name} {disabled} class="story-option"><span aria-hidden="true">A</span>{name}</SelectItem>
{/snippet}

{#if story === "basic"}
	<div class="story-row">
		{@render log()}
		<button type="button">Before</button>
		<ModeSelect setValue={onPick} />
		<button type="button">After</button>
	</div>
{:else if story === "groups"}
	<div class="story-row">
		<ModeSelect label="Color" value="Blue">
			<SelectGroup>
				<SelectGroupLabel class="story-group-label">Text</SelectGroupLabel>
				{@render color("Red")}
				{@render color("Blue")}
			</SelectGroup>
			<SelectGroup class="story-separator">
				<SelectGroupLabel class="story-group-label">Background</SelectGroupLabel>
				{@render color("Purple")}
				{@render color("Gray", true)}
			</SelectGroup>
		</ModeSelect>
	</div>
{:else if story === "no-value"}
	<div class="story-row">
		{@render log()}
		<!-- A pinned empty value and an uncontrolled select: neither may pick the first option by itself. -->
		<ModeSelect label="Pinned" value="" setValue={onPick} />
		<SelectProvider setValue={onPick}>
			<SelectLabel class="story-label">Uncontrolled</SelectLabel>
			<Select class="story-trigger">Choose</Select>
			<SelectPopover class="story-Select" gutter={4}>{@render options(MODES)}</SelectPopover>
		</SelectProvider>
	</div>
{:else if story === "remove-option"}
	<div class="story-row">
		{@render log()}
		<!-- Delete removes the active option without any typing, like a row that a live update takes away. -->
		<ModeSelect
			label="Removable"
			value=""
			setValue={onPick}
			popover={{
				onkeydown: (event) => {
					if (event.key !== "Delete") return;
					const id = event.currentTarget.getAttribute("aria-activedescendant");
					const text = id ? document.getElementById(id)?.textContent : null;
					if (text) modes = modes.filter((mode) => mode !== text);
				},
			}}
		>
			{@render options(modes)}
		</ModeSelect>
	</div>
{:else if story === "long-list"}
	<div class="story-row">
		<ModeSelect label="Long" value="Item 01">{@render options(LONG)}</ModeSelect>
	</div>
{:else if story === "multiple"}
	<div class="story-row">
		<output data-testid="value">{colors.join(",")}</output>
		<!-- In place, as a Svelte app can do it. -->
		<SelectProvider value={colors} setValue={(next: readonly string[]) => colors.splice(0, Infinity, ...next)}>
			<SelectLabel class="story-label">Colors</SelectLabel>
			<Select class="story-trigger">{colors.join(", ") || "None"}</Select>
			<SelectPopover class="story-Select" gutter={4}>{@render options(["Red", "Green", "Blue"])}</SelectPopover>
		</SelectProvider>
	</div>
{:else if story === "no-auto-focus"}
	<div class="story-row">
		<ModeSelect label="Keep focus" value="" popover={{ autoFocusOnShow: false }} />
	</div>
{:else if story === "typeahead-off"}
	<div class="story-row">
		{@render log()}
		<SelectProvider value="Agent" setValue={onPick}>
			<SelectLabel class="story-label">View</SelectLabel>
			<Select class="story-trigger" typeahead={false}>Agent</Select>
			<SelectPopover class="story-Select" gutter={4}>{@render options(MODES)}</SelectPopover>
		</SelectProvider>
	</div>
{:else if story === "same-width"}
	<div class="story-row">
		<ModeSelect label="Wide" popover={{ sameWidth: true, class: "story-Select story-Select-narrow" }} />
	</div>
{:else if story === "unmount-on-hide"}
	<div class="story-row">
		{@render log()}
		<ModeSelect label="Unmounted" setValue={onPick} popover={{ unmountOnHide: true }} />
	</div>
{:else if story === "search"}
	<div class="story-row">
		{@render log()}
		<output data-testid="submits">{submits}</output>
		<!-- The search input is the only text field in this form, so a plain Enter would submit it. -->
		<form
			onsubmit={(event) => {
				event.preventDefault();
				submits += 1;
			}}
		>
			<FruitSearch label="Fruit" {onPick} />
		</form>
		<button type="button">After</button>
	</div>
{:else if story === "row-actions"}
	<div class="story-row">
		{@render log()}
		<SelectProvider
			value={chat}
			setValue={(next: string) => {
				onPick(next);
				chat = next;
			}}
		>
			<Select class="story-trigger" aria-label="Past chats">{chat}</Select>
			<SelectPopover class="story-Select" gutter={4} aria-label="Chats">
				<SelectSearch class="story-search" aria-label="Search chats" autoSelect />
				<SelectList aria-label="Chat list">
					{#each ["Chat 1", "Chat 2", "Chat 3"] as name (name)}
						<ThreadRow
							value={name}
							starred={starred.includes(name)}
							onStarredChange={(next) =>
								(starred = next ? [...starred, name] : starred.filter((item) => item !== name))}
						/>
					{/each}
				</SelectList>
			</SelectPopover>
		</SelectProvider>
	</div>
{:else if story === "controlled"}
	<div class="story-row">
		<output data-testid="requests">{requests.join(",")}</output>
		<label><input type="checkbox" bind:checked={refuseClose} /> Refuse close</label>
		<ModeSelect
			{open}
			setOpen={(next) => {
				requests.push(next ? "open" : "closed");
				if (next || !refuseClose) open = next;
			}}
			popover={{
				// Delete closes it without a request.
				onkeydown: (event) => {
					if (event.key === "Delete") open = false;
				},
			}}
		/>
		<button type="button">Outside</button>
	</div>
{:else if story === "strict-toggle"}
	<div class="story-row"><ModeSelect /></div>
{:else if story === "strict-controlled"}
	<div class="story-row"><ModeSelect {open} setOpen={(next) => (open = next)} /></div>
{:else if story === "tooltip-inside"}
	<div class="story-row">
		<ModeSelect label="Source">
			{#each MODES as mode (mode)}
				<SelectItem value={mode} class="story-option">
					<TooltipProvider placement="right">
						<TooltipAnchor focusable={false}>
							{#snippet render(props)}
								<span {...props}>{mode}</span>
							{/snippet}
						</TooltipAnchor>
						<Tooltip class="story-Tooltip">{mode}: the full text</Tooltip>
					</TooltipProvider>
				</SelectItem>
			{/each}
		</ModeSelect>
	</div>
{:else if story === "dialog-from-item"}
	<div class="story-row">
		<ModeSelect label="Action">
			<SelectItem value="Agent" class="story-option">Agent</SelectItem>
			<SelectItem value="Settings" class="story-option" onclick={() => dialog?.showModal()}>Settings</SelectItem>
		</ModeSelect>
		<dialog bind:this={dialog} aria-label="Settings dialog" class="story-dialog">
			<button type="button" onclick={() => dialog?.close()}>Close dialog</button>
		</dialog>
	</div>
{:else if story === "in-dialog"}
	<div>
		<button type="button" onclick={() => dialog?.showModal()}>Open dialog</button>
		<dialog bind:this={dialog} aria-label="Settings" class="story-dialog"><ModeSelect /></dialog>
	</div>
{:else if story === "in-modal-popover"}
	<PopoverProvider placement="bottom-start">
		<PopoverDisclosure>Open card</PopoverDisclosure>
		<Popover modal gutter={4} aria-label="Card" class="story-dialog"><ModeSelect /></Popover>
	</PopoverProvider>
{:else if story === "anchor-rect"}
	<div>
		{@render log()}
		<button type="button" onclick={() => (caretOpen = true)}>Reopen</button>
		{#if caretOpen}
			<SelectProvider open value="" setOpen={(next) => (caretOpen = next)} setValue={onPick}>
				<!-- unmountOnHide: with no trigger, the list must still find a document for its anchor. -->
				<SelectPopover
					class="story-Select"
					aria-label="Caret picker"
					anchorRect={{ x: 300, y: 200, width: 2, height: 18 }}
					unmountOnHide
				>
					<!-- The parent refuses digits. -->
					<SelectSearch
						class="story-search"
						aria-label="Search files"
						autoSelect
						value={query}
						oninput={(event) => (query = event.currentTarget.value.replace(/\d/g, ""))}
					/>
					<SelectList aria-label="Files">{@render options(["image.png", "video.mp4"])}</SelectList>
				</SelectPopover>
			</SelectProvider>
		{/if}
	</div>
{:else if story === "flips"}
	<div class="story-corner" style="bottom: 4px; left: 200px"><ModeSelect label="Bottom edge" open /></div>
{/if}
