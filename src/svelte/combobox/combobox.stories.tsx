import type { Meta, StoryObj } from "@storybook/react-vite";
import { SvelteStory } from "../svelte-story.tsx";
import ComboboxStories from "./combobox-stories.svelte";

const meta = {
	title: "Svelte/Combobox",
	// Each story has the id of its React story after "svelte-", so the same e2e tests can open both.
	render: (_args, context) => (
		<SvelteStory component={ComboboxStories} story={context.id.replace("svelte-combobox--", "")} />
	),
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {};
export const Cancel: Story = {};
export const StrictTyping: Story = {};
export const Inline: Story = {};
export const Suggestions: Story = {};
export const AppLike: Story = {};
export const InForm: Story = {};
export const Controlled: Story = {};
export const StrictControlled: Story = {};
export const InDialog: Story = {};
export const ScrollContainer: Story = {};
