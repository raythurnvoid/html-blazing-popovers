<script lang="ts">
	import { PLACEMENTS } from "../../layer/placement.ts";
	import "../../menu/menu.stories.css";
	import TipButton from "../story-tip-button.svelte";
	import { Tooltip, TooltipAnchor, TooltipProvider } from "../tooltip/tooltip.ts";
	import Drop from "./menu-stories-drop.svelte";
	import Sub from "./menu-stories-sub.svelte";
	import {
		ContextMenuTrigger,
		Menu,
		MenuButton,
		MenuGroup,
		MenuGroupLabel,
		MenuItem,
		MenuItemCheckbox,
		MenuItemRadio,
		MenuProvider,
	} from "./menu.ts";

	const { story }: { story: string } = $props();

	const STORY_COLORS = ["Default", "Purple", "Red", "Pink"];
	const TURN_INTO = ["Text", "Heading 1", "Heading 2", "Heading 3", "Bullet list", "Numbered list", "To-do list"];
	const COLORS = ["Default", "Gray", "Brown", "Orange", "Yellow", "Green", "Blue", "Purple"];

	// Shows the last clicked item and each setOpen call, so tests can read what happened.
	let entries = $state<string[]>([]);
	const add = (entry: string) => entries.push(entry);

	let checked = $state(false);
	let color = $state("Default");
	let background = $state("Default");
	let version = $state(0);
	let open = $state(false);
	let sticky = $state(false);
	let canShare = $state(true);
	let all = $state(false);
	let dialog = $state<HTMLDialogElement>();
	let dialogOpen = $state(false);
	let picked = $state("Purple");
	let at = $state<{ x: number; y: number } | null>(null);

	// Open the native dialog after the menu closed and focus went back to the button, like an app opens its
	// dialogs through state. The dialog then returns focus to the button when it closes.
	$effect(() => {
		if (dialogOpen) dialog?.showModal();
	});
</script>

{#snippet log()}
	<output class="story-log" data-testid="log">{entries.join(",")}</output>
{/snippet}

{#snippet plain(name: string, onclick?: () => void)}
	<MenuItem class="story-MenuItem" {onclick}>{name}</MenuItem>
{/snippet}

<!-- A contained, scrolling root with two submenus (gutter 8, shift -5), items that keep the menu open, and a
third level. -->
{#snippet blockMenu()}
	<MenuProvider placement="right-start">
		<MenuButton>Block menu</MenuButton>
		<Menu class="story-Menu story-Menu-contained">
			<div class="story-scroll" tabindex="-1">
				{@render plain("Delete", () => add("Delete"))}
				{@render plain("Duplicate node", () => add("Duplicate"))}
				<Sub name="Turn into ›" contained>
					<div class="story-scroll" tabindex="-1">
						{#each TURN_INTO as name (name)}
							<MenuItem class="story-MenuItem" hideOnClick={false} onclick={() => add(name)}>{name}</MenuItem>
						{/each}
					</div>
				</Sub>
				<Sub name="Color ›">
					{#each COLORS as name (name)}
						<MenuItem class="story-MenuItem" hideOnClick={false} onclick={() => add(name)}>{name}</MenuItem>
					{/each}
					<Sub name="More ›">
						{@render plain("Custom color", () => add("Custom"))}
						{@render plain("Reset color", () => add("Reset"))}
					</Sub>
				</Sub>
				{@render plain("Copy link", () => add("Copy link"))}
				{@render plain("Move up", () => add("Move up"))}
				{@render plain("Move down", () => add("Move down"))}
			</div>
		</Menu>
	</MenuProvider>
{/snippet}

<!-- One set of radio items, in its own group. -->
{#snippet radioGroup(label: string, value: string, setValue: (name: string) => void)}
	<MenuGroup class="story-MenuGroup">
		<MenuGroupLabel class="story-MenuLabel">{label}</MenuGroupLabel>
		{#each STORY_COLORS as name (name)}
			<MenuItemRadio class="story-MenuItem" checked={value === name} onclick={() => setValue(name)}>
				<span aria-hidden="true">A</span>
				{name}
			</MenuItemRadio>
		{/each}
	</MenuGroup>
{/snippet}

<!-- One tree row with its own context menu and a ⋮ button in the same provider. -->
{#snippet row(name: string)}
	<MenuProvider setOpen={(next) => add(`${name} ${next ? "open" : "closed"}`)}>
		<ContextMenuTrigger>
			{#snippet render(props)}
				<div class="story-tree-row" role="treeitem" aria-selected="false" tabindex={0} aria-label={name} {...props}>
					<span>{name}</span>
					<!-- A Tab stop inside the row. -->
					<MenuButton>
						{#snippet render(buttonProps)}
							<button type="button" class="story-more" {...buttonProps}>⋮</button>
						{/snippet}
					</MenuButton>
				</div>
			{/snippet}
		</ContextMenuTrigger>
		<Menu class="story-Menu" aria-label="Actions for {name}">
			{@render plain("Rename", () => add(`Rename ${name}`))}
			{@render plain("Copy", () => add(`Copy ${name}`))}
			<MenuItem class="story-MenuItem" disabled>Paste</MenuItem>
			{@render plain("Archive", () => add(`Archive ${name}`))}
		</Menu>
	</MenuProvider>
{/snippet}

{#snippet tab(name: string, id?: string)}
	<ContextMenuTrigger>
		{#snippet render(props)}
			<div class="story-tree-row" role="tab" {id} tabindex={0} aria-label={name} {...props}><span>{name}</span></div>
		{/snippet}
	</ContextMenuTrigger>
{/snippet}

<!-- Swatches that take focus themselves, in a menu at the pointer. -->
{#snippet swatches()}
	{#each STORY_COLORS as name (name)}
		<MenuItemRadio
			class="story-MenuItem"
			checked={picked === name}
			hideOnClick
			data-autofocus={picked === name}
			onclick={() => {
				add(name);
				picked = name;
			}}
		>
			{#snippet render(props)}
				<button type="button" {...props}>{name}</button>
			{/snippet}
		</MenuItemRadio>
	{/each}
	<Sub name="More ›" virtualFocus={false}>{@render plain("Custom", () => add("Custom"))}</Sub>
{/snippet}

{#snippet places()}
	{@render log()}
	<div class="story-tree">
		{#each ["First", "Second"] as name (name)}
			<!-- Safari focuses a clicked button only when it has a tabindex. -->
			<button
				type="button"
				tabindex="0"
				onclick={() => add(`click ${name}`)}
				oncontextmenu={(event) => {
					event.preventDefault();
					add(`menu ${name}`);
					at = { x: event.clientX, y: event.clientY };
				}}
			>
				{name}
			</button>
		{/each}
	</div>
{/snippet}

<!-- #region basics -->
{#if story === "basic"}
	<div class="story-row">
		{@render log()}
		<input aria-label="Before input" />
		<Drop label="Actions" setOpen={(next) => add(next ? "open" : "closed")}>
			{@render plain("Upload file", () => add("Upload file"))}
			{@render plain("Cut", () => add("Cut"))}
			{@render plain("Copy", () => add("Copy"))}
			<MenuItem class="story-MenuItem" disabled onclick={() => add("Paste")}>Paste into root folder</MenuItem>
			{@render plain("Éclair recipe", () => add("Éclair"))}
			<MenuItem class="story-MenuItem" hideOnClick={false} onclick={() => add("Keep open")}>Keep open</MenuItem>
			{@render plain("Show archived items", () => add("Show archived"))}
		</Drop>
		<button type="button">After</button>
	</div>
{:else if story === "long-list"}
	<div class="story-row">
		<Drop label="Colors">
			<!-- tabindex -1 keeps the scroller out of the Tab order. -->
			<div class="story-scroll" tabindex="-1">
				{#each { length: 30 }, index}
					{@render plain(`Color ${index + 1}`)}
				{/each}
			</div>
		</Drop>
		<button type="button">After</button>
	</div>
{:else if story === "checkbox"}
	<div class="story-row">
		<Drop label="More options">
			{@render plain("Collapse all")}
			<MenuItemCheckbox class="story-MenuItem" {checked} onclick={() => (checked = !checked)}>
				<span aria-hidden="true">{checked ? "☑" : "☐"}</span> Show archived items
			</MenuItemCheckbox>
		</Drop>
		<button type="button">After</button>
	</div>
{:else if story === "radio"}
	<!-- Two sets with the same names, each in its own group, and a sample letter marked aria-hidden before
	each name. -->
	<div class="story-row">
		<Drop label="Color">
			{@render radioGroup("Text", color, (name) => (color = name))}
			{@render radioGroup("Background", background, (name) => (background = name))}
		</Drop>
		<button type="button">After</button>
	</div>
{:else if story === "groups"}
	<Drop label="Block">
		<MenuGroupLabel class="story-MenuLabel">Actions</MenuGroupLabel>
		<MenuGroup class="story-MenuGroup">
			<MenuGroupLabel class="story-MenuLabel">Edit</MenuGroupLabel>
			{@render plain("Duplicate")}
			{@render plain("Copy link")}
		</MenuGroup>
		<MenuGroup class="story-MenuGroup">{@render plain("Delete")}</MenuGroup>
	</Drop>
{:else if story === "link-item"}
	<Drop label="Chat">
		<MenuItem class="story-MenuItem">
			{#snippet render(props)}
				<a href="#linked" {...props}>Open chat</a>
			{/snippet}
		</MenuItem>
		<MenuItem class="story-MenuItem" disabled>
			{#snippet render(props)}
				<a href="#disabled" {...props}>Open archived chat</a>
			{/snippet}
		</MenuItem>
		{@render plain("Rename")}
	</Drop>
{:else if story === "disabled-trigger"}
	<div class="story-row">
		<MenuProvider>
			<MenuButton>
				{#snippet render(props)}
					<button type="button" disabled {...props}>More actions</button>
				{/snippet}
			</MenuButton>
			<Menu class="story-Menu">{@render plain("Archive")}</Menu>
		</MenuProvider>
		<button type="button">After</button>
	</div>
{:else if story === "text-field"}
	<div class="story-row">
		<Drop label="Filter">
			<input aria-label="Filter text" />
			<label><input type="checkbox" /> Match case</label>
			{@render plain("Apple")}
			{@render plain("Banana")}
			<Sub name="More ›">{@render plain("Cherry")}</Sub>
		</Drop>
		<!-- Like a menu in an editor node view: the menu renders inside the editable root. -->
		<div contenteditable="true" role="textbox" tabindex="0" aria-label="Editor">
			<p>Text before the node</p>
			<div contenteditable="false">
				<Drop label="Node">
					{@render plain("Delete node")}
					{@render plain("Duplicate node")}
				</Drop>
			</div>
		</div>
	</div>
{:else if story === "replaced-button"}
	<!-- The key gives the button a new DOM element on each click of the item. -->
	<div class="story-row">
		<MenuProvider>
			{#key version}
				<MenuButton>Button {version}</MenuButton>
			{/key}
			<Menu class="story-Menu">
				<MenuItem class="story-MenuItem" hideOnClick={false} onclick={() => (version += 1)}>Replace button</MenuItem>
			</Menu>
		</MenuProvider>
		<!-- A menu with its own label keeps it. The button name does not replace it. -->
		<span id="story-own-label">Recent files</span>
		<MenuProvider>
			<MenuButton>Recent</MenuButton>
			<Menu class="story-Menu" aria-labelledby="story-own-label">{@render plain("notes.md")}</Menu>
		</MenuProvider>
		<!-- A wrapper that passes `id={undefined}` still names the menu. -->
		<MenuProvider>
			<MenuButton id={undefined}>Wrapped</MenuButton>
			<Menu class="story-Menu">{@render plain("todo.md")}</Menu>
		</MenuProvider>
	</div>
	<!-- #endregion basics -->

	<!-- #region controlled -->
{:else if story === "strict-controlled"}
	<div class="story-row">
		{@render log()}
		<MenuProvider
			{open}
			setOpen={(next) => {
				add(next ? "open" : "closed");
				open = next;
			}}
		>
			<MenuButton>Jobs</MenuButton>
			<Menu class="story-Menu" unmountOnHide>
				{@render plain("Retry")}
				{@render plain("Cancel")}
			</Menu>
		</MenuProvider>
		<!-- A parent that refuses every change: setOpen runs, and the menu stays closed. -->
		<Drop label="Locked" open={false} setOpen={(next) => add(next ? "asked open" : "asked closed")}>
			{@render plain("Never shown")}
		</Drop>
		<!-- A parent that accepts an open and refuses every close. -->
		<Drop
			label="Sticky"
			open={sticky}
			setOpen={(next) => {
				add(next ? "sticky open" : "sticky asked closed");
				if (next) sticky = true;
			}}
		>
			{@render plain("Stay")}
			<MenuItem class="story-MenuItem" hideOnClick={false} onclick={() => (sticky = false)}>Close by parent</MenuItem>
		</Drop>
		<button type="button" onclick={() => (open = !open)}>Toggle from outside</button>
	</div>
	<!-- #endregion controlled -->

	<!-- #region submenus -->
{:else if story === "submenu"}
	<!-- The top-left layout leaves room below, so every submenu opens down and to the right. -->
	<div class="story-row">
		{@render log()}
		{@render blockMenu()}
	</div>
	<input class="story-corner" style="left: 16px; bottom: 16px" aria-label="Outside input" />
{:else if story === "submenu-flipped"}
	<!-- Centered: the "Color" submenu does not fit below its item, so the browser flips it up. -->
	<div class="story-row">
		{@render log()}
		{@render blockMenu()}
	</div>
{:else if story === "submenu-rtl"}
	<div class="story-row story-row-rtl" dir="rtl">
		{@render log()}
		{@render blockMenu()}
	</div>
{:else if story === "removed-submenu"}
	<!-- Like a menu fed by live data: an item of the open submenu removes the whole submenu. -->
	<Drop label="File">
		{@render plain("Rename")}
		{#if canShare}
			<Sub name="Share ›">
				{@render plain("Email")}
				<MenuItem class="story-MenuItem" hideOnClick={false} onclick={() => (canShare = false)}>Stop sharing</MenuItem>
			</Sub>
		{/if}
		{@render plain("Delete")}
	</Drop>
	<!-- #endregion submenus -->

	<!-- #region context menu -->
{:else if story === "context-menu"}
	{@render log()}
	<div class="story-tree" role="tree" aria-label="Files">
		{#each ["alpha", "bravo", "charlie", "delta"] as name (name)}
			{@render row(name)}
		{/each}
	</div>
	<!-- Like a virtualized list: a transformed container must not move the menu. -->
	<div class="story-tree story-tree-transformed" role="tree" aria-label="Moved files">{@render row("echo")}</div>
	<div class="story-corner" style="right: 4px; bottom: 4px">
		<div class="story-tree" role="tree" aria-label="Corner files">{@render row("zulu")}</div>
	</div>
	<!-- No button and no menu label, so the tab's id names the menu. The second trigger has no id: the menu
	must not keep the name notes.md. -->
	<div role="tablist" aria-label="Chats">
		<MenuProvider>
			{@render tab("notes.md", "story-tab-notes")}
			{@render tab("todo.md")}
			<Menu class="story-Menu">{@render plain("Close", () => add("Close tab"))}</Menu>
		</MenuProvider>
	</div>
	<!-- A row with an id around a button of the same provider. A right click while the menu is open renames it. -->
	<MenuProvider>
		<ContextMenuTrigger>
			{#snippet render(props)}
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div class="story-tree-row" id="story-row-report" aria-label="report.md" {...props}>
					<span>report.md</span>
					<MenuButton>
						{#snippet render(buttonProps)}
							<button type="button" class="story-more" {...buttonProps}>Report actions</button>
						{/snippet}
					</MenuButton>
				</div>
			{/snippet}
		</ContextMenuTrigger>
		<Menu class="story-Menu">{@render plain("Open", () => add("Open report.md"))}</Menu>
	</MenuProvider>
	<input class="story-outside" aria-label="Outside input" />
	<!-- #endregion context menu -->

	<!-- #region modal -->
{:else if story === "modal"}
	{@render places()}
	<MenuProvider
		placement="right-start"
		orientation="both"
		virtualFocus={false}
		open={at !== null}
		setOpen={(next) => {
			if (!next) at = null;
		}}
	>
		<Menu class="story-Menu" modal slide aria-label="Colors" getAnchorRect={() => at}>{@render swatches()}</Menu>
	</MenuProvider>
{:else if story === "unmounted"}
	<!-- The usual Svelte shape: the whole menu is in the page only while something is selected. -->
	{@render places()}
	{#if at}
		{@const point = at}
		<MenuProvider placement="right-start" virtualFocus={false} open setOpen={() => (at = null)}>
			<Menu class="story-Menu" modal aria-label="Colors" getAnchorRect={() => point}>{@render swatches()}</Menu>
		</MenuProvider>
	{/if}
	<!-- #endregion modal -->

	<!-- #region placement -->
{:else if story === "placements"}
	<div>
		<label><input type="checkbox" bind:checked={all} /> Show all</label>
		<div class="story-grid">
			{#each PLACEMENTS as placement (placement)}
				<Drop label={placement} {placement} open={all || undefined}>{@render plain(placement)}</Drop>
			{/each}
		</div>
	</div>
	<!-- #endregion placement -->

	<!-- #region layers -->
{:else if story === "tooltip-on-item"}
	<div class="story-row">
		<MenuProvider>
			<MenuButton>
				{#snippet render(props)}
					<TipButton tip="More actions" {...props}>⋮</TipButton>
				{/snippet}
			</MenuButton>
			<Menu class="story-Menu">
				<TooltipProvider placement="right" timeout={0}>
					<TooltipAnchor>
						{#snippet render(props)}
							<MenuItem class="story-MenuItem" {...props}>Archive</MenuItem>
						{/snippet}
					</TooltipAnchor>
					<Tooltip class="story-Tooltip">Moves the file to the archive</Tooltip>
				</TooltipProvider>
				{@render plain("Rename")}
			</Menu>
		</MenuProvider>
		<button type="button">After</button>
	</div>
{:else if story === "only-while-open"}
	<MenuProvider {open} setOpen={(next) => (open = next)}>
		<MenuButton>File</MenuButton>
		{#if open}<Menu class="story-Menu">{@render plain("Rename")}</Menu>{/if}
	</MenuProvider>
{:else if story === "item-opens-dialog"}
	<div class="story-row">
		<Drop label="File">{@render plain("Rename…", () => (dialogOpen = true))}</Drop>
		<dialog bind:this={dialog} aria-label="Rename" onclose={() => (dialogOpen = false)}>
			<input aria-label="New name" />
			<button type="button" onclick={() => dialog!.close()}>Close</button>
		</dialog>
	</div>
{:else if story === "in-dialog"}
	<button type="button" onclick={() => dialog!.showModal()}>Open dialog</button>
	<dialog bind:this={dialog} aria-label="Settings">
		<p>Escape closes the menu first, then the dialog.</p>
		<Drop label="Options">{@render plain("Option")}</Drop>
	</dialog>
{/if}
<!-- #endregion layers -->
