import {useState} from "react";
import {Loading} from "./Loading.tsx";
import {getMenuType, resolveDropdownLayout} from "../lib/layout-resolver.ts";
import {MenuDropdown} from "./Megamenu/MenuDropdown.tsx";
import {MenuItem} from "./MenuItem.tsx";
import type {MegaMenuProps} from "../domain/megamenu.types.ts";

export function MegamenuContent({ items, loading = false, theme, mobile = false }: MegaMenuProps & {mobile?: boolean}) {
    const [activeId, setActiveId] = useState<string | null>(null);

    if (loading) return <Loading />

    return (
        <div className="megamenu">
            {items && items.map(level1 => {
                const isActive = activeId === level1.id;
                const layout = resolveDropdownLayout(level1.url, theme);
                const menuType = getMenuType(level1, layout);
                const hasSubmenu = menuType !== "none";

                return (
                    <div
                        key={level1.id}
                        className={[
                            "megamenu-item",
                            isActive && "is-active",
                            `menu-${menuType}`
                        ].filter(Boolean).join(" ")}
                        onMouseEnter={mobile ? undefined : () => setActiveId(level1.id)}
                        onMouseLeave={mobile ? undefined : () => setActiveId(null)}
                        onBlur={event => {
                            if (!event.currentTarget.contains(event.relatedTarget)) {
                                setActiveId(current => current === level1.id ? null : current);
                            }
                        }}
                        onKeyDown={event => {
                            if (event.key === "Escape" && isActive) {
                                setActiveId(null);
                                event.currentTarget.querySelector<HTMLButtonElement>(".parent-item")?.focus();
                            }
                        }}
                    >
                        <MenuItem
                            item={level1}
                            isActive={isActive}
                            onToggle={() => setActiveId(isActive ? null : level1.id)}
                            isParent
                            hasSubmenu={hasSubmenu}
                        />

                        {hasSubmenu && <MenuDropdown item={level1} type={menuType} />}
                    </div>
                );
            })}
        </div>
    );
}
