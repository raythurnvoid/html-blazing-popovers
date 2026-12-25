<script lang="ts">
	import "../../combobox/combobox.stories.css";
	import FruitCombobox from "./combobox-stories-fruit.svelte";
	import {
		Combobox,
		ComboboxGroup,
		ComboboxGroupLabel,
		ComboboxItem,
		ComboboxList,
		ComboboxPopover,
		ComboboxProvider,
	} from "./combobox.ts";

	const { story }: { story: string } = $props();

	const ACTIONS = ["Improve writing", "Fix spelling", "Make shorter", "Continue writing"];
	const KEYS = ["file.path", "file.name", "status", "priority"];
	const PEOPLE = ["ann@example.com", "ben@example.com", "eve@example.com"];

	let text = $state("");
	let picked = $state("");
	let open = $state(false);
	let entries = $state<string[]>([]);
	let submits = $state(0);
	let requests = $state<string[]>([]);
	let refuseClose = $state(false);
	let people = $state<string[]>([]);
	let dialog = $state<HTMLDialogElement>();

	const actions = $derived(ACTIONS.filter((action) => action.toLowerCase().includes(text.toLowerCase())));
	// Like the app, a picked key leaves `key:` in the text, and the list then shows values for that key.
	const pickedKey = $derived(text.includes(":") ? text.slice(0, text.indexOf(":")) : null);
	const keys = $derived(
		pickedKey === null
			? KEYS.filter((key) => key.includes(text))
			: ["high", "low"].map((value) => `${pickedKey}:${value}`).filter((value) => value.startsWith(text)),
	);
	const found = $derived(people.filter((person) => person.includes(text)));
</script>

{#if story === "basic"}
	<div class="story-row">
		<button type="button">Before</button>
		<FruitCombobox />
		<button type="button">After</button>
	</div>
{:else if story === "cancel"}
	<div class="story-row"><FruitCombobox cancel /></div>
{:else if story === "strict-typing"}
	<div class="story-row"><FruitCombobox /></div>
{:else if story === "inline"}
	<div class="story-column">
		<output data-testid="picked">{picked}</output>
		<!-- Like t3-chat's inline AI list: no popover, the list is always shown under the input. -->
		<ComboboxProvider open value={text} setValue={(value) => (text = value)}>
			<Combobox class="story-input" aria-label="Ask AI" autoSelect={false} />
			<ComboboxList class="story-inline-list" aria-label="AI actions">
				<ComboboxGroup>
					<ComboboxGroupLabel class="story-group-label">Edit selection</ComboboxGroupLabel>
					{#each actions as action (action)}
						<ComboboxItem
							value={action}
							class="story-option"
							hideOnClick={false}
							setValueOnClick={false}
							onclick={() => (picked = action)}
						>
							{action}
						</ComboboxItem>
					{/each}
				</ComboboxGroup>
			</ComboboxList>
		</ComboboxProvider>
	</div>
{:else if story === "suggestions"}
	<div class="story-row">
		<!-- The people load after the first key, so the list opens later than the text changes. A whole address
		is not a search, so Enter then takes the typed text. No digits. -->
		<ComboboxProvider
			value={text}
			setValue={(value) => {
				text = value.replace(/\d/g, "");
				if (people.length === 0) setTimeout(() => (people = PEOPLE), 50);
			}}
			open={open && found.length > 0}
			setOpen={(next) => (open = next)}
			compositeElementInFocusOrder={false}
		>
			<Combobox class="story-input" aria-label="Guests" autoSelect={!text.endsWith(".com")} />
			<ComboboxPopover class="story-Combobox" gutter={4} blurOnHoverEnd={false} aria-label="People">
				{#each found as person (person)}
					<ComboboxItem value={person} class="story-option" data-autofocus={person === "ben@example.com" || undefined}>
						{person}
					</ComboboxItem>
				{/each}
			</ComboboxPopover>
		</ComboboxProvider>
	</div>
{:else if story === "app-like"}
	<div class="story-row">
		<output data-testid="log">{entries.join(",")}</output>
		<ComboboxProvider value={text} setValue={(value) => (text = value)} {open} setOpen={(next) => (open = next)}>
			<Combobox
				class="story-input"
				aria-label="Search files"
				showOnChange={false}
				showOnClick={false}
				showOnKeyPress={false}
				onfocus={() => (open = true)}
				onkeydown={(event) => {
					// Enter on an active suggestion is used by the combobox first, and the caller's own Enter commits
					// the text when no suggestion took it.
					if (event.defaultPrevented) return;
					if (event.key === " " && event.ctrlKey) {
						event.preventDefault();
						open = true;
					}
					if (event.key === "Enter") entries.push(`submit ${text}`);
				}}
			/>
			<button
				type="button"
				aria-label="Add search filter"
				aria-controls="app-like-suggestions"
				onclick={() => (open = true)}
			>
				+
			</button>
			<ComboboxPopover id="app-like-suggestions" class="story-Combobox" gutter={4} aria-label="Search filters">
				<ComboboxList aria-label="Search suggestions">
					{#each keys as key (key)}
						<ComboboxItem
							value={key}
							class="story-option"
							hideOnClick={false}
							setValueOnClick={false}
							onclick={() => (text = `${key}:`)}
						>
							{key}
						</ComboboxItem>
					{/each}
				</ComboboxList>
				<details class="story-details">
					<summary>Filter syntax</summary>
					key:value
				</details>
			</ComboboxPopover>
		</ComboboxProvider>
		<button type="button">After</button>
	</div>
{:else if story === "in-form"}
	<div class="story-row">
		<output data-testid="submits">{submits}</output>
		<form
			onsubmit={(event) => {
				event.preventDefault();
				submits += 1;
			}}
		>
			<FruitCombobox />
		</form>
	</div>
{:else if story === "controlled"}
	<div class="story-row">
		<output data-testid="requests">{requests.join(",")}</output>
		<label><input type="checkbox" bind:checked={refuseClose} /> Refuse close</label>
		<FruitCombobox
			{open}
			setOpen={(next) => {
				requests.push(next ? "open" : "closed");
				if (next || !refuseClose) open = next;
			}}
		/>
	</div>
{:else if story === "strict-controlled"}
	<div class="story-row"><FruitCombobox {open} setOpen={(next) => (open = next)} /></div>
{:else if story === "in-dialog"}
	<div>
		<button type="button" onclick={() => dialog?.showModal()}>Open dialog</button>
		<dialog bind:this={dialog} aria-label="Search dialog" class="story-dialog"><FruitCombobox /></dialog>
	</div>
{:else if story === "scroll-container"}
	<div class="story-scroller" data-testid="scroller">
		<div class="story-scroller-spacer"></div>
		<FruitCombobox />
		<div class="story-scroller-spacer"></div>
	</div>
{/if}
