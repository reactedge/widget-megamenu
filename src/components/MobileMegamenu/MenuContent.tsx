import {useState} from "react";
import type {MegaMenuProps} from "../../domain/megamenu.types.ts";
import {useConfigState} from "../../state/Config/useConfigState.ts";
import {Loading} from "../Loading.tsx";
import {getMenuType, resolveDropdownLayout} from "../../lib/layout-resolver.ts";
import {MenuDropdown} from "../Megamenu/MenuDropdown.tsx";
import {MenuItem} from "../MenuItem.tsx";

export function MegamenuContent({ items, loading = false }: MegaMenuProps) {
    const [activeId, setActiveId] = useState<string | null>(null);
    const {settings} = useConfigState();

    if (loading || items && !items.length) return <Loading />

    return (
        <div className="megamenu">
            {items && items.map(level1 => {
                const isActive = activeId === level1.id;
                const layout = resolveDropdownLayout(level1.url, settings);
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
                        onClick={() => setActiveId(level1.id)}
                        /*onMouseLeave={() => setActiveId(null)}*/
                    >
                        <MenuItem
                            item={level1}
                            isActive={isActive}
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
