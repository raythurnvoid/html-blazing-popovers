import type { Meta, StoryObj } from "@storybook/react-vite";
import { SvelteStory } from "../svelte-story.tsx";
import SelectStories from "./select-stories.svelte";

const meta = {
	title: "Svelte/Select",
	// Each story has the id of its React story after "svelte-", so the same e2e tests can open both.
	render: (_args, context) => (
		<SvelteStory component={SelectStories} story={context.id.replace("svelte-select--", "")} />
	),
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {};
export const Groups: Story = {};
export const NoValue: Story = {};
export const RemoveOption: Story = {};
export const LongList: Story = {};
export const Multiple: Story = {};
export const NoAutoFocus: Story = {};
export const TypeaheadOff: Story = {};
export const SameWidth: Story = {};
export const UnmountOnHide: Story = {};
export const Search: Story = {};
export const RowActions: Story = {};
export const Controlled: Story = {};
export const StrictToggle: Story = {};
export const StrictControlled: Story = {};
export const TooltipInside: Story = {};
export const DialogFromItem: Story = {};
export const InDialog: Story = {};
export const InModalPopover: Story = {};
export const AnchorRect: Story = {};
export const Flips: Story = { parameters: { layout: "fullscreen" } };
