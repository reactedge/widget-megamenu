import {expect, test, type Locator, type Page} from "@playwright/test";

const start = "/?reactedge_debug=eager";

async function openMenu(page: Page): Promise<Locator> {
    await page.goto(start);
    const menu = page.locator("megamenu-widget").first();
    await expect(menu).toBeVisible();
    return menu;
}

test.describe("Active menu", () => {
    let menu: Locator;

    test.beforeEach(async ({page}) => {
        menu = await openMenu(page);
    });

    test("The navigation menu displays top-level items from the active menu", async () => {
        await expect(menu.locator(".megamenu-item").first()).toBeVisible();
        await expect(menu.locator(".megamenu-item").first()).toHaveText(/\S/);
    });

    test("Hovering over a parent menu item reveals its submenu and moving away hides it", async ({page}) => {
        const parent = menu.locator(".megamenu-item").filter({has: page.locator(".has-submenu")}).first();
        const dropdown = parent.locator(".megamenu-dropdown");
        await expect(dropdown).toBeHidden();
        await parent.locator(".parent-label").hover();
        await expect(dropdown).toBeVisible();
        await expect(dropdown.getByRole("link").first()).toHaveAttribute("href", /\S/);
        await page.mouse.move(0, 700);
        await expect(dropdown).toBeHidden();
    });

    test.describe("Mobile", () => {
        test.use({viewport: {width: 375, height: 800}});

        test("The mobile menu opens with its toggle and closes with Escape", async ({page}) => {
            const toggle = menu.locator(".menu-toggle");
            await expect(toggle).toHaveAttribute("aria-expanded", "false");
            await toggle.click();
            await expect(toggle).toHaveAttribute("aria-expanded", "true");
            await expect(menu.locator(".drawer .megamenu-item").first()).toBeVisible();
            await page.keyboard.press("Escape");
            await expect(toggle).toHaveAttribute("aria-expanded", "false");
        });
    });
});

test.describe("Bootstrap menu contracts", () => {
    let menu: Locator;

    test.beforeEach(async ({page, baseURL}, info) => {
        test.skip(info.project.name !== "local", "Requires the local bootstrap fixture");
        await page.route("**/data.json", route => route.fulfill({json: [
            {id: "products", label: "Hero Product", url: "#", children: [
                {id: "tiled", label: "Tiled Gallery", url: new URL(start, baseURL).href, children: []},
                {id: "classic", label: "Classic Gallery", url: "/classic", children: []},
            ]},
            {id: "editor", label: "Word Editor", url: "/word-editor", meta: {type: "cta"}, children: []},
        ]}));
        menu = await openMenu(page);
    });

    test("The navigation menu shows the configured call to action and destination", async () => {
        const cta = menu.locator("a.cta-link");
        await expect(cta).toHaveText("Word Editor");
        await expect(cta).toHaveAttribute("href", "/word-editor");
    });

    test("The navigation menu highlights the current link and its parent", async () => {
        await expect(menu.locator(".parent-label.is-breadcrumb")).toContainText("Hero Product");
        await expect(menu.locator("a.link.in-breadcrumb")).toHaveText("Tiled Gallery");
    });
});
