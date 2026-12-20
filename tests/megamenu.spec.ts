import {expect, test, type Locator, type Page} from "@playwright/test";

const start = "/?reactedge_debug=eager";
const leaf = (label: string, url: string) => ({id: label, label, url, children: []});
const bags = {...leaf("Bags", "/?section=bags"), image: "/menu-test/bags.svg"};
const shoes = leaf("Shoes", "/shoes");
const left = {image: {position: "left", src: "/menu-test/left.svg", alt: "Summer sale", href: "/sale"}};
const right = {image: {position: "right", src: "/menu-test/right.svg", alt: "New collection"}};
const groups = [
    {...leaf("Travel", "/travel"), children: [leaf("Suitcases", "/suitcases"), leaf("Backpacks", "/backpacks")]},
    {...leaf("Sport", "/sport"), children: [leaf("Trainers", "/trainers")]},
];
const items = [
    leaf("Home", "/"),
    {...leaf("Shop", "/shop"), children: [bags, shoes]},
    {...leaf("Gear", "/gear"), children: [bags, shoes]},
    {...leaf("Explore", "/explore"), children: groups},
    {...leaf("Browse", "/browse"), children: groups},
    {...leaf("Offers", "/offers"), children: [right, shoes, left]},
    {...leaf("News", "/news"), children: [right]},
    leaf("About", "/about"),
    {...leaf("Join", "/join"), meta: {type: "cta"}},
];
const dropdownLayouts = {"/shop": "list", "/gear": "tiles", "/explore": "tiles", "/browse": "list"};

async function installMenu(page: Page) {
    await page.route("**/default.json", route => route.fulfill({
        json: {data: {items: []}, settings: {theme: {dropdownLayouts}}},
    }));
    await page.route("**/data.json", route => route.fulfill({json: items}));
    await page.route("**/menu-test/*.svg", route => route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="60"><rect width="100" height="60" fill="teal"/></svg>',
    }));
}

async function follow(page: Page, link: Locator, path: string) {
    await expect(link).toHaveAttribute("href", path);
    const destination = new URL(path, page.url()).href;
    await page.route(destination, route => route.fulfill({body: "Menu destination"}));
    await link.click();
    await expect(page).toHaveURL(destination);
}

async function bounds(locator: Locator) {
    await expect(locator).toBeVisible();
    const box = await locator.boundingBox();
    if (!box) throw new Error("Missing submenu content");
    return box;
}

async function checkPromotions(submenu: Locator, axis: "x" | "y") {
    const before = submenu.getByAltText(left.image.alt);
    const after = submenu.getByAltText(right.image.alt);
    for (const image of [before, after]) await expect(image).toHaveJSProperty("naturalWidth", 100);
    const first = await bounds(before);
    const links = await bounds(submenu.getByRole("link", {name: "Shoes"}));
    const last = await bounds(after);
    const size = axis === "x" ? "width" : "height";
    expect(first[axis] + first[size]).toBeLessThanOrEqual(links[axis]);
    expect(links[axis] + links[size]).toBeLessThanOrEqual(last[axis]);
}

test.describe("Megamenu", () => {
    let menu: Locator;
    let entries: Locator;

    test.beforeEach(async ({page}, info) => {
        if (info.project.name === "local") await installMenu(page);
        await page.goto(start);
        menu = page.locator("megamenu-widget").first();
        await expect(menu).toBeVisible();
        entries = menu.locator(".megamenu-item");
    });

    async function reveal(label: string) {
        const parent = menu.getByRole("button", {name: label, exact: true});
        await parent.hover();
        const submenu = menu.getByRole("navigation", {name: label, exact: true});
        await expect(submenu).toBeVisible();
        return submenu;
    }

    test("Display the top-level navigation items defined in the contract.", async () => {
        await expect(entries.first()).toBeVisible();
        const labels = entries.locator(".parent-label, .cta-link__label");
        await expect(labels.first()).toHaveText(/\S/);
        if (test.info().project.name === "local") {
            await expect(labels).toHaveCount(items.length);
            for (const [index, item] of items.entries()) await expect(labels.nth(index)).toContainText(item.label);
        }
    });

    test("Allow visitors to reveal a submenu by hovering over its parent menu item and hide it when moving away on desktop.", async ({page}) => {
        const parent = entries.filter({has: page.locator(".has-submenu")}).first();
        const dropdown = parent.locator(".megamenu-dropdown");
        await expect(dropdown).toBeHidden();
        await parent.locator(".parent-label").hover();
        await expect(dropdown).toBeVisible();
        await page.mouse.move(0, 700);
        await expect(dropdown).toBeHidden();
    });

    test.describe("Mobile", () => {
        test.use({viewport: {width: 375, height: 800}, hasTouch: true});

        test("Allow visitors to open and close the mobile navigation menu.", async ({page}) => {
            const toggle = menu.locator(".menu-toggle");
            await expect(toggle).toHaveAttribute("aria-expanded", "false");
            await toggle.tap();
            await expect(toggle).toHaveAttribute("aria-expanded", "true");
            await expect(entries.first()).toBeInViewport();
            await page.keyboard.press("Escape");
            await expect(toggle).toHaveAttribute("aria-expanded", "false");
            await expect(entries.first()).not.toBeInViewport();
            await toggle.tap();
            await expect(entries.first()).toBeInViewport();
            await page.touchscreen.tap(370, 400);
            await expect(toggle).toHaveAttribute("aria-expanded", "false");
        });

        test("Allow visitors to explore nested menu levels on mobile.", async ({page}) => {
            requireFixture();
            await menu.locator(".menu-toggle").tap();
            await menu.getByRole("button", {name: "Explore"}).tap();
            const submenu = menu.getByRole("navigation", {name: "Explore"});
            await expect(submenu.getByRole("heading", {name: "Travel"})).toBeVisible();
            await follow(page, submenu.getByRole("link", {name: "Backpacks"}), "/backpacks");
        });

        test("On mobile, display left-positioned promotional images above the submenu items and right-positioned images below them.", async () => {
            requireFixture();
            await menu.locator(".menu-toggle").tap();
            await menu.getByRole("button", {name: "Offers"}).tap();
            await checkPromotions(menu.getByRole("navigation", {name: "Offers"}), "y");
        });
    });

    function requireFixture() {
        test.skip(test.info().project.name !== "local", "Uses the local menu contract and destinations");
    }

    test.describe("Configured menu", () => {
        test.beforeEach(requireFixture);

        test("Allow visitors to navigate to the configured destination when selecting a menu item without a submenu.", async ({page}) => {
            await follow(page, menu.getByRole("link", {name: "About"}), "/about");
        });

        test("Display submenu items as a list of links when the layout preference is set to list or is unspecified in the contract.", async () => {
            for (const name of ["Shop", "Offers"]) {
                const submenu = await reveal(name);
                const links = submenu.getByRole("region").getByRole("link");
                await expect(links).toHaveText(name === "Shop" ? ["Bags", "Shoes"] : ["Shoes"]);
                await expect(links.last()).toHaveAttribute("href", shoes.url);
                await expect(submenu.locator(".menu-tile")).toHaveCount(0);
            }
        });

        test("Display submenu items as tiles with optional thumbnail images when the layout preference is set to tiles in the contract.", async () => {
            const submenu = await reveal("Gear");
            const tiles = submenu.getByRole("listitem").getByRole("link");
            await expect(tiles).toHaveText(["Bags", "Shoes"]);
            await expect(tiles.first()).toHaveAttribute("href", bags.url);
            await expect(tiles.first().getByAltText("Bags")).toHaveAttribute("src", bags.image);
            await expect(tiles.last().getByRole("img")).toHaveCount(0);
        });

        test("Display submenu items grouped under their respective headings when a third navigation level is present, regardless of the layout preference.", async () => {
            for (const name of ["Explore", "Browse"]) {
                const submenu = await reveal(name);
                for (const group of groups) {
                    const column = submenu.locator(".megamenu-col").filter({hasText: group.label});
                    await expect(column.getByRole("heading", {name: group.label, exact: true})).toBeVisible();
                    await expect(column.getByRole("link")).toHaveText(group.children.map(child => child.label));
                }
            }
        });

        test("Display a submenu containing promotional images only when no navigation links are configured.", async () => {
            const submenu = await reveal("News");
            await expect(submenu.getByAltText(right.image.alt)).toHaveJSProperty("naturalWidth", 100);
            await expect(submenu.getByRole("link")).toHaveCount(0);
            await expect(submenu.getByRole("region")).toHaveCount(0);
        });

        test("Display promotional images to the left or right of submenu items according to their position in the contract.", async () => {
            await checkPromotions(await reveal("Offers"), "x");
        });

        test("Allow visitors to follow the configured destination of a promotional image when a link is provided.", async ({page}) => {
            const submenu = await reveal("Offers");
            await follow(page, submenu.getByRole("link", {name: left.image.alt}), left.image.href);
        });

        test("Display a menu item as a call to action when configured as such in the contract and allow visitors to follow its configured destination.", async ({page}) => {
            const cta = menu.getByRole("link", {name: "Join"});
            await expect(cta).toHaveClass(/cta-link/);
            await follow(page, cta, "/join");
        });

        test("Highlight a top-level menu item when its destination matches the current page.", async () => {
            const home = menu.getByRole("link", {name: "Home"});
            await expect(home).toHaveAttribute("aria-current", "page");
            await expect(home.locator(".parent-label")).toHaveClass(/is-breadcrumb/);
            await expect(menu.getByRole("link", {name: "About"})).not.toHaveAttribute("aria-current", "page");
        });

        test("Highlight the active submenu link and its parent menu item when the current page matches the submenu link's destination.", async ({page}) => {
            await page.goto("/?section=bags&reactedge_debug=eager");
            for (const name of ["Shop", "Gear"]) {
                const submenu = await reveal(name);
                const parent = menu.getByRole("button", {name});
                await expect(parent.locator(".parent-label")).toHaveClass(/is-breadcrumb/);
                await expect(submenu.getByRole("link", {name: /Bags/})).toHaveAttribute("aria-current", "page");
                await expect(submenu.getByRole("link", {name: "Shoes"})).not.toHaveAttribute("aria-current", "page");
            }
        });

        test("Allow visitors to navigate the menu using the keyboard.", async ({page}) => {
            await menu.getByRole("link", {name: "Home"}).focus();
            await page.keyboard.press("Tab");
            const parent = menu.getByRole("button", {name: "Shop"});
            await expect(parent).toBeFocused();
            await page.keyboard.press("Enter");
            await expect(parent).toHaveAttribute("aria-expanded", "true");
            await page.keyboard.press("Tab");
            await expect(menu.getByRole("link", {name: "Bags"})).toBeFocused();
            await page.keyboard.press("Escape");
            await expect(parent).toBeFocused();
            await expect(parent).toHaveAttribute("aria-expanded", "false");
            await page.keyboard.press("Space");
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            const shoesLink = menu.getByRole("link", {name: "Shoes"});
            await expect(shoesLink).toBeFocused();
            const destination = new URL(shoes.url, page.url()).href;
            await page.route(destination, route => route.fulfill({body: "Menu destination"}));
            await page.keyboard.press("Enter");
            await expect(page).toHaveURL(destination);
        });
    });
});
