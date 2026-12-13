import assert from "node:assert/strict";
import {test} from "node:test";
import {readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";

const contract = {settings: {theme: {dropdownLayouts: {"/gear": "tiles"}}}};
const link = {id: "bag", label: "Bag", url: "/bag", image: "/bag.png", children: []};
const group = {...link, id: "bags", label: "Bags", children: [link]};
const image = {src: "/promo.png", alt: "Sale", href: "/sale", label: "Shop sale"};

function render(url: string, children: unknown[]) {
    const bootstrap = [{id: "shop", label: "Shop", url, children}];
    return renderHtml(readWidgetConfig(contract, bootstrap), undefined, bootstrap);
}

for (const [type, url, child] of [
    ["simple-list", "/shop", link],
    ["simple-tiles", "/gear.html", link],
    ["complex", "/gear.html", group]
] as const) {
    for (const position of ["left", "right"]) {
        test(`${type} places the image on the ${position}`, () => {
            const html = render(url, [child, {image: {...image, position}}]);
            assert.ok(html.includes(`menu-${type}`));
            assert.match(html, /href="\/sale" aria-label="Shop sale"/);
            assert.match(html, /src="\/promo.png" alt="Sale"/);
            assert.equal(html.match(/href="\/bag"/g)?.length, 1);
            assert.equal(html.indexOf('src="/promo.png"') < html.indexOf('href="/bag"'), position === "left");
            assert.equal(html.includes('src="/bag.png"'), type === "simple-tiles");
        });
    }
}

test("unlinked images can flank the same menu", () => {
    const nodes = ["right", "left"].map(position => ({image: {position, src: `/${position}.png`, alt: ""}}));
    const html = render("/shop", [...nodes, link]);
    assert.match(html, /left.png.*href="\/bag".*right.png/);
    assert.equal(html.match(/<a /g)?.length, 1);
});

test("ordinary links keep the original contract and invalid image positions fail validation", () => {
    assert.ok(!render("/shop", [link]).includes("megamenu-images"));
    assert.throws(() => render("/shop", [{image: {...image, position: "top"}}]), /position/);
});

test("data.items supports an image-only dropdown without a bootstrap array", () => {
    const item = {...link, children: [{image: {...image, position: "right"}}]};
    const config = readWidgetConfig({...contract, data: {items: [item]}}, undefined);
    assert.deepEqual(config.data.items[0]?.children, []);
    assert.equal(config.data.items[0]?.dropdownImages?.[0]?.src, image.src);
});
