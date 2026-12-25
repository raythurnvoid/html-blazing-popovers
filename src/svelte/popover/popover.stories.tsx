import type { Meta, StoryObj } from "@storybook/react-vite";
import { SvelteStory } from "../svelte-story.tsx";
import PopoverStories from "./popover-stories.svelte";

const meta = {
	title: "Svelte/Popover",
	// Each story has the id of its React story after "svelte-", so the same e2e tests can open both.
	render: (_args, context) => (
		<SvelteStory component={PopoverStories} story={context.id.replace("svelte-popover--", "")} />
	),
} satisfies Meta;

export default meta;

type Story = StoryObj;

// #region the React stories
export const Basic: Story = {};
export const NoTabbable: Story = {};
export const Autofocus: Story = {};
export const StrictToggle: Story = {};
export const DisabledTrigger: Story = {};
export const Controlled: Story = {};
export const StrictControlled: Story = {};
export const Dismiss: Story = {};
export const Placements: Story = {};
export const Flips: Story = { parameters: { layout: "fullscreen" } };
export const OverflowPadding: Story = { parameters: { layout: "fullscreen" } };
export const Slide: Story = { parameters: { layout: "fullscreen" } };
export const AnchorRect: Story = {};
export const Modal: Story = {};
export const ModalLater: Story = {};
export const ModalLayers: Story = {};
export const HideOnEscape: Story = {};
export const TooltipInside: Story = {};
export const Nested: Story = {};
export const ParentCloseTooltip: Story = {};
export const EscapeOwner: Story = {};
export const InDialog: Story = {};
export const KeepMounted: Story = {};
export const HiddenContainer: Story = {};
export const InertContainer: Story = {};
// #endregion the React stories

export const Unmounted: Story = {};
