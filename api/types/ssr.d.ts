import type { ReactElement } from "react";

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  image?: string | null;
  children: MenuItem[];
  meta?: { type?: "link" | "cta" | "banner"; icon?: "arrow" | "external" };
}

export interface PreviewProps {
  contract: unknown;
  hostElement?: HTMLElement;
  bootstrap: MenuItem[];
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
