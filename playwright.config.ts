import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "./e2e",
	globalSetup: "./e2e/warm-up.ts",
	fullyParallel: false,
	forbidOnly: !!process.env.CI,
	retries: 0,
	use: {
		baseURL: "http://127.0.0.1:6116",
		trace: "on-first-retry",
	},
	projects: [
		...(["chromium", "webkit", "firefox"] as const).flatMap((browserName) => [
			{ name: browserName, testIgnore: "svelte-*", use: { browserName } },
			// The Svelte components run the same specs, plus their own.
			{
				name: `svelte-${browserName}`,
				testMatch: [
					"tooltip.spec.ts",
					"popover.spec.ts",
					"menu.spec.ts",
					"select.spec.ts",
					"combobox.spec.ts",
					"svelte-*",
				],
				use: { browserName },
			},
		]),
	],
	webServer: {
		command: "pnpm exec storybook dev -p 6116 --ci",
		url: "http://127.0.0.1:6116",
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
});
