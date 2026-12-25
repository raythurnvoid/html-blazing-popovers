import type { Meta, StoryObj } from "@storybook/react-vite";
import { SvelteStory } from "../svelte-story.tsx";
import TooltipStories from "./tooltip-stories.svelte";

const meta = {
	title: "Svelte/Tooltip",
	// Each story has the id of its React story after "svelte-", so the same e2e tests can open both.
	render: (_args, context) => (
		<SvelteStory component={TooltipStories} story={context.id.replace("svelte-tooltip--", "")} />
	),
} satisfies Meta;

export default meta;

type Story = StoryObj;

// #region the React stories
export const HoverDelay: Story = {};
export const FocusOpen: Story = {};
export const TwoTips: Story = {};
export const SharedAnchors: Story = {};
export const InteractiveContent: Story = {};
export const Rerender: Story = {};
export const ControlledClosed: Story = {};
export const ControlledOpen: Story = {};
export const ControlledDismiss: Story = {};
export const ControlledSwitch: Story = {};
export const Described: Story = {};
export const CustomId: Story = {};
export const Disabled: Story = {};
export const NotFocusable: Story = {};
export const ToggleDisabled: Story = {};
export const RenderForms: Story = {};
export const KeepMounted: Story = {};
export const PortalIgnored: Story = {};
export const RefSwap: Story = {};
export const Placements: Story = {};
export const Flips: Story = { parameters: { layout: "fullscreen" } };
export const Rtl: Story = {};
export const Arrows: Story = {};
export const ArrowAim: Story = {};
export const ArrowRing: Story = {};
export const ArrowFallback: Story = {};
export const Hoverable: Story = {};
export const NotInteractive: Story = {};
export const ShowOnHover: Story = {};
export const ShowOnFocus: Story = {};
export const CloseOnPress: Story = {};
export const PreventDefault: Story = {};
export const OwnElement: Story = {};
export const ScrollContainer: Story = {};
export const ManyRows: Story = {};
export const InDialog: Story = {};
export const EscapePassesThrough: Story = {};
// #endregion the React stories

// #region tooltip()
export const Text: Story = {};
export const TextInLayers: Story = {};
export const TextCut: Story = {};
export const TextManyRows: Story = {};
// #endregion tooltip()
