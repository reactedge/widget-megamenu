import type {MenuType, TopLevelItem} from "../../domain/megamenu.types.ts";
import {MenuItem} from "../MenuItem.tsx";
import {MenuTile} from "./MenuTile.tsx";
import {MenuLevelTwo} from "./MenuLevelTwo.tsx";
import {ImagePanel} from "./MenuDropdown/ImagePanel.tsx";

type Props = {
    item: TopLevelItem;
    type: Exclude<MenuType, "none">;
};

export function MenuDropdown({item, type}: Props) {
    const {children, dropdownImages = []} = item;
    const links = (
        <>
            {type === "simple-list" && children.map(child => <MenuItem key={child.id} item={child} />)}
            {type === "simple-tiles" && (
                <ul className="megamenu-tiles">
                    {children.map(child => (
                        <li key={child.id}>
                            <MenuTile item={child} />
                        </li>
                    ))}
                </ul>
            )}
            {type === "complex" && children.map(child => (
                <MenuLevelTwo key={child.id} label={child.label} children={child.children} />
            ))}
        </>
    );

    return (
        <nav className="megamenu-dropdown" aria-label={item.label}>
            <ImagePanel images={dropdownImages.filter(image => image.position === "left")} />
            {children.length > 0 && (
                <section className="megamenu-options" aria-label={item.label}>
                    {links}
                </section>
            )}
            <ImagePanel images={dropdownImages.filter(image => image.position === "right")} />
        </nav>
    );
}
