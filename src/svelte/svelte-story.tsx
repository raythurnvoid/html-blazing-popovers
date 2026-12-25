import { useLayoutEffect, useRef } from "react";
import { mount, unmount, type Component } from "svelte";

/**
 * The Storybook is a React one, so each Svelte story mounts its component into a div.
 */
export function SvelteStory(props: { component: Component<{ story: string }>; story: string }) {
	const { component, story } = props;
	const target = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const app = mount(component, { target: target.current!, props: { story } });
		return () => void unmount(app);
	}, [component, story]);

	return <div ref={target} style={{ display: "contents" }} />;
}
