import {isActiveItem} from "../../lib/url.ts";
import type {NavItem} from "../../domain/megamenu.types.ts";

type MenuTileProps = {
    item: NavItem;
};

export function MenuTile({ item }: MenuTileProps) {
    return (
        <a
            href={item.url}
            aria-current={isActiveItem(item.url) ? "page" : undefined}
            className="menu-tile"
        >
            {item.image && (
                <img
                    src={item.image}
                    alt={item.label}
                    className="menu-tile__image"
                />
            )}

            <span className="menu-tile__label">
                {item.label}
            </span>
        </a>
    );
}
