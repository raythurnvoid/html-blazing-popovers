import { expect, test, type Page } from "@playwright/test";

// The short form, `{@attach tooltip("...")}`. The full tooltip has the same tests as React, in tooltip.spec.ts.

async function openStory(page: Page, id: string) {
	await page.goto(`/iframe.html?id=svelte-tooltip--${id}&viewMode=story`);
	await expect(page.locator("#storybook-root .story-row, #storybook-root > * > *").first()).toBeVisible();
}

function tip(page: Page) {
	return page.getByRole("tooltip");
}

function button(page: Page, name: string) {
	return page.getByRole("button", { name, exact: true });
}

/**
 * Press a button from a script, so the pointer and the focus stay where they are.
 */
async function pressFromScript(page: Page, name: string) {
	await button(page, name).evaluate((node: HTMLElement) => node.click());
}

test("hover and keyboard focus open it, with the options and without a tab stop", async ({ page }) => {
	await openStory(page, "text");
	await expect(page.locator(".np-TooltipPositioner")).toHaveCount(0);
	await button(page, "Save").hover();
	await page.waitForTimeout(300);
	expect(await tip(page).count()).toBe(0);
	await expect(tip(page)).toHaveText("Save the file");
	await expect(tip(page)).toHaveClass("np-Tooltip story-Tooltip");
	await expect(tip(page)).toHaveAttribute("data-side", "bottom");
	await expect(tip(page)).toHaveAttribute("data-enter", "");
	await page.mouse.move(5, 5);
	await expect(page.locator(".np-TooltipPositioner")).toHaveCount(0);

	await page.keyboard.press("Tab");
	await expect(button(page, "Save")).toBeFocused();
	await expect(tip(page)).toHaveText("Save the file", { timeout: 150 });
	await expect(page.getByText("Label")).not.toHaveAttribute("tabindex");
	await page.keyboard.press("Tab");
	await expect(tip(page)).toHaveText("Going away");
});

test("a changed text updates the open tooltip, and an empty text closes it", async ({ page }) => {
	await openStory(page, "text");
	await button(page, "Save").hover();
	await expect(tip(page)).toHaveText("Save the file");
	const first = await tip(page).elementHandle();
	await pressFromScript(page, "Change text");
	await expect(tip(page)).toHaveText("Saving the file");
	expect(await first!.evaluate((node) => node.isConnected && node.matches(":popover-open *"))).toBe(true);

	await pressFromScript(page, "Clear text");
	await expect(tip(page)).toHaveCount(0);
	await page.mouse.move(5, 5);
	await button(page, "Save").hover();
	await page.waitForTimeout(700);
	expect(await tip(page).count()).toBe(0);
});

test("the tooltip goes away with its element", async ({ page }) => {
	await openStory(page, "text");
	await button(page, "Remove").hover();
	await expect(tip(page)).toHaveText("Going away");
	await pressFromScript(page, "Take away");
	await expect(button(page, "Remove")).toHaveCount(0);
	await expect(page.locator(".np-TooltipPositioner")).toHaveCount(0);
});

test("it goes away with an element that is removed during the delay", async ({ page }) => {
	await openStory(page, "text");
	await button(page, "Remove").hover();
	await pressFromScript(page, "Take away");
	await page.waitForTimeout(700);
	await expect(page.locator(".np-TooltipPositioner")).toHaveCount(0);
});

test("inside a modal dialog and a popover, it opens in that layer and is not inert", async ({ page }) => {
	await openStory(page, "text-in-layers");
	await button(page, "Open dialog").click();
	await page.getByLabel("Name").hover();
	await expect(tip(page)).toHaveText("Your full name");
	// An inert tooltip lets the pointer fall through to the backdrop.
	const hitsTip = () =>
		tip(page).evaluate((node) => {
			const box = node.getBoundingClientRect();
			return node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
		});
	expect(await hitsTip()).toBe(true);
	// The text of the tooltip is not a part of the label.
	await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveCount(1);
	await page.mouse.move(5, 5);
	await expect(tip(page)).toHaveCount(0);

	await button(page, "Open popover").click();
	await button(page, "Share").hover();
	await expect(tip(page)).toHaveText("Share the file");
	expect(await tip(page).evaluate((node) => !!node.parentElement!.parentElement!.closest("[popover]"))).toBe(true);
	expect(await hitsTip()).toBe(true);
});

test("a function reads the text from the element, here only when the layout cuts it", async ({ page }) => {
	await openStory(page, "text-cut");
	await page.getByText("Short", { exact: true }).hover();
	await page.waitForTimeout(700);
	expect(await tip(page).count()).toBe(0);
	await page.getByText("A long name").hover();
	await expect(tip(page)).toHaveText("A long name that does not fit into the box");
});

test("many rows: idle rows have two listeners and no styles, and one row opens one tooltip", async ({ page }) => {
	await page.addInitScript(() => {
		const counts = new WeakMap<EventTarget, number>();
		(window as unknown as { listenerCounts: typeof counts }).listenerCounts = counts;
		// oxlint-disable-next-line typescript/unbound-method -- it is called with apply below
		const add = EventTarget.prototype.addEventListener;
		EventTarget.prototype.addEventListener = function (...args: Parameters<typeof add>) {
			counts.set(this, (counts.get(this) ?? 0) + 1);
			return add.apply(this, args);
		};
	});
	await openStory(page, "text-many-rows");
	const rows = page.locator(".story-rows-item");
	await expect(rows).toHaveCount(1000);
	await rows.nth(4).hover();
	await expect(tip(page)).toHaveText("Row 5");
	const { listeners, styled } = await rows.evaluateAll((nodes) => {
		const { listenerCounts } = window as unknown as { listenerCounts: WeakMap<EventTarget, number> };
		return {
			listeners: [...new Set(nodes.filter((_, index) => index !== 4).map((node) => listenerCounts.get(node)))],
			styled: nodes.filter((node) => node.hasAttribute("style")).length,
		};
	});
	expect(listeners).toEqual([2]);
	expect(styled).toBe(1);
});
