import type {NavItem} from "../domain/megamenu.types.ts";

function normalisePath(url: URL): string {
    url.searchParams.delete("reactedge_debug");
    const path = url.pathname.replace(/\/+$/, "") || "/";
    return url.origin + path + url.search + url.hash;
}

export function isActiveItem(itemUrl: string | null): boolean {
    if (!itemUrl || itemUrl.startsWith("#") || typeof window === "undefined") return false;
    try {
        const current = new URL(window.location.href);
        return normalisePath(new URL(itemUrl, current)) === normalisePath(current);
    } catch {
        return false;
    }
}

export function isInBreadCrumb(item: NavItem): boolean {
    return isActiveItem(item.url) || item.children.some(isInBreadCrumb);
}
