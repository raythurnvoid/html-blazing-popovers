import type { Meta, StoryObj } from "@storybook/react-vite";
import { SvelteStory } from "../svelte-story.tsx";
import MenuStories from "./menu-stories.svelte";

const meta = {
	title: "Svelte/Menu",
	// Each story has the id of its React story after "svelte-", so the same e2e tests can open both.
	render: (_args, context) => <SvelteStory component={MenuStories} story={context.id.replace("svelte-menu--", "")} />,
} satisfies Meta;

export default meta;

type Story = StoryObj;

// #region the React stories
export const Basic: Story = {};
export const LongList: Story = {};
export const Checkbox: Story = {};
export const Radio: Story = {};
export const Groups: Story = {};
export const LinkItem: Story = {};
export const DisabledTrigger: Story = {};
export const TextField: Story = {};
export const ReplacedButton: Story = {};
export const StrictControlled: Story = {};
export const Submenu: Story = { parameters: { layout: "padded" } };
export const SubmenuFlipped: Story = {};
export const SubmenuRtl: Story = { parameters: { layout: "padded" } };
export const RemovedSubmenu: Story = {};
export const ContextMenu: Story = { parameters: { layout: "fullscreen" } };
export const Modal: Story = { parameters: { layout: "fullscreen" } };
export const Placements: Story = {};
export const OnlyWhileOpen: Story = {};
export const TooltipOnItem: Story = {};
export const ItemOpensDialog: Story = {};
export const InDialog: Story = {};
// #endregion the React stories

export const Unmounted: Story = { parameters: { layout: "fullscreen" } };
