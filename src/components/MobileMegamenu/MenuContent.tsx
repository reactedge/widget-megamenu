import type {MegaMenuProps} from "../../domain/megamenu.types.ts";
import {MegamenuContent as Menu} from "../MegamenuContent.tsx";

export function MegamenuContent(props: MegaMenuProps) {
    return <Menu {...props} mobile />;
}
