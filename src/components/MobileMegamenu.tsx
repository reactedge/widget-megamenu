import {useId, useRef, useState} from "react";
import {Loading} from "./Loading.tsx";
import type {MegaMenuProps} from "../domain/megamenu.types.ts";
import {DrawerInline} from "./Drawer/DrawerInline.tsx";
import {MegamenuContent} from "./MobileMegamenu/MenuContent.tsx";

export function MobileMegamenu({ items, loading = false, theme }: MegaMenuProps) {
    const drawerId = useId();
    const toggle = useRef<HTMLButtonElement>(null);
    const [isOpen, setIsOpen] = useState(false);

    if (loading || (items && !items.length)) return <Loading />

    return (
        <>
            <button
                className="menu-toggle"
                aria-expanded={isOpen}
                type="button"
                ref={toggle}
                aria-label="Menu"
                aria-controls={drawerId}
                onClick={() => setIsOpen(true)}
            >
                ☰
            </button>

            <DrawerInline
                id={drawerId}
                isOpen={isOpen}
                onClose={() => {
                    setIsOpen(false);
                    toggle.current?.focus();
                }}
            >
                <MegamenuContent items={items} theme={theme} />
            </DrawerInline>
        </>
    );
}