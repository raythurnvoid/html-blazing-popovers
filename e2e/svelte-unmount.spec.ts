import { expect, test } from "@playwright/test";

// In React, an app keeps the provider and passes `open`. In Svelte, it often puts the whole popover or menu in
// an `{#if}`, so it leaves the page in the moment it closes. A press outside then leaves focus on the page.
// Every other close gives it back.
for (const close of ["Escape", "own button", "outside press"]) {
	test(`a popover that leaves the page on close: ${close}`, async ({ page }) => {
		await page.goto("/iframe.html?id=svelte-popover--unmounted&viewMode=story");
		const select = page.getByRole("button", { name: "Select", exact: true });
		await select.focus();
		await page.keyboard.press("Enter");
		await expect(page.getByRole("button", { name: "Done", exact: true })).toBeFocused();

		if (close === "Escape") await page.keyboard.press("Escape");
		if (close === "own button") await page.keyboard.press("Enter");
		if (close === "outside press") await page.mouse.click(5, 300);
		await expect(page.getByRole("dialog")).toHaveCount(0);
		if (close === "outside press") await expect(select).not.toBeFocused();
		else await expect(select).toBeFocused();
		await expect(page.locator("body > span[aria-hidden]")).toHaveCount(0);
	});
}

for (const close of ["Escape", "Tab", "item", "submenu item", "outside press"]) {
	test(`a menu that leaves the page on close: ${close}`, async ({ page }) => {
		await page.goto("/iframe.html?id=svelte-menu--unmounted&viewMode=story");
		const first = page.getByRole("button", { name: "First", exact: true });
		await first.focus();
		await first.click({ button: "right" });
		await expect(page.getByRole("menuitemradio", { name: "Purple" })).toBeFocused();

		if (close === "Escape" || close === "Tab") await page.keyboard.press(close);
		if (close === "item") await page.keyboard.press("Enter");
		if (close === "submenu item") {
			await page.keyboard.press("End");
			await page.keyboard.press("ArrowRight");
			await expect(page.getByRole("menuitem", { name: "Custom" })).toBeFocused();
			await page.keyboard.press("Enter");
		}
		if (close === "outside press") await page.mouse.click(5, 300);
		await expect(page.getByRole("menu")).toHaveCount(0);
		if (close === "outside press") await expect(first).not.toBeFocused();
		else await expect(first).toBeFocused();
		await expect(page.locator("body > span[aria-hidden]")).toHaveCount(0);
	});
}
