import {expect, test} from "@playwright/test";

const start = "/?reactedge_debug=eager";

test("renders top-level links from the active menu", async ({page}) => {
    await page.goto(start);
    const menu = page.locator("megamenu-widget").first();
    await expect(menu.locator(".megamenu-item").first()).toBeVisible();
    await expect(menu.locator(".megamenu-item").first()).toHaveText(/\S/);
});

test("hovering a parent reveals its submenu and leaving closes it", async ({page}) => {
    await page.goto(start);
    const menu = page.locator("megamenu-widget").first();
    const parent = menu.locator(".megamenu-item").filter({has: page.locator(".has-submenu")}).first();
    const dropdown = parent.locator(".megamenu-dropdown");
    await expect(dropdown).toBeHidden();
    await parent.locator(".parent-label").hover();
    await expect(dropdown).toBeVisible();
    await expect(dropdown.getByRole("link").first()).toHaveAttribute("href", /\S/);
    await page.mouse.move(0, 700);
    await expect(dropdown).toBeHidden();
});

test("mobile menu opens and closes with Escape", async ({page}) => {
    await page.setViewportSize({width: 375, height: 800});
    await page.goto(start);
    const menu = page.locator("megamenu-widget").first();
    const toggle = menu.locator(".menu-toggle");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(menu.locator(".drawer .megamenu-item").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test.describe("Bootstrap menu contracts", () => {
    test.beforeEach(async ({page, baseURL}, info) => {
        test.skip(info.project.name !== "local", "Requires the local bootstrap fixture");
        await page.route("**/data.json", route => route.fulfill({json: [
            {id: "products", label: "Hero Product", url: "#", children: [
                {id: "tiled", label: "Tiled Gallery", url: new URL(start, baseURL).href, children: []},
                {id: "classic", label: "Classic Gallery", url: "/classic", children: []},
            ]},
            {id: "editor", label: "Word Editor", url: "/word-editor", meta: {type: "cta"}, children: []},
        ]}));
        await page.goto(start);
    });

    test("renders the configured call to action", async ({page}) => {
        const cta = page.locator("megamenu-widget a.cta-link");
        await expect(cta).toHaveText("Word Editor");
        await expect(cta).toHaveAttribute("href", "/word-editor");
    });

    test("marks the matching child and its parent as the current breadcrumb", async ({page}) => {
        const menu = page.locator("megamenu-widget");
        await expect(menu.locator(".parent-label.is-breadcrumb")).toContainText("Hero Product");
        await expect(menu.locator("a.link.in-breadcrumb")).toHaveText("Tiled Gallery");
    });
});
