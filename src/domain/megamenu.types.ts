import type { NavItem } from "../../api/types/ssr.js";
export type { NavItem };

export interface MegaMenuDataConfig {
    readonly items: TopLevelItem[];
}

export type MegaMenuSettingsConfig = {
    urlSuffix: string;
    dropdownLayouts?: {
        [urlPath: string]: "list" | "tiles";
    };
};

export type MenuType =
    | "none"
    | "simple-list"
    | "simple-tiles"
    | "complex";

export type MegaMenuProps = {
    items: TopLevelItem[] | undefined;
    loading?: boolean;
    theme: MegaMenuSettingsConfig | undefined
};

export type NavItem = {
    id: string
    label: string
    url: string
    image: string | null
    children: NavItem[]
    meta?: {
        type?: "link" | "cta" | "banner" | undefined
        icon?: "arrow" | "external" | undefined
    }
}

export type DropdownImage = {
    src: string;
    alt: string;
    position: "left" | "right";
    href?: string | undefined;
    label?: string | undefined;
};

export type TopLevelItem = NavItem & {
    dropdownImages?: DropdownImage[];
};
