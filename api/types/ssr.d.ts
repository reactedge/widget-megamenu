import type { ReactElement } from "react";

/** Validated menu node. The schema normalises missing images to null. */
export type NavItem = {
  id: string;
  label: string;
  url: string;
  image: string | null;
  children: NavItem[];
  meta?: {
    type?: "link" | "cta" | "banner" | undefined;
    icon?: "arrow" | "external" | undefined;
  };
};

/** Bootstrap data may omit images at any depth. */
export interface MenuItem extends Omit<NavItem, "image" | "children"> {
  image?: NavItem["image"];
  children: MenuItem[];
}

export interface PreviewProps {
  contract: unknown;
  hostElement?: HTMLElement;
  bootstrap: MenuItem[];
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
