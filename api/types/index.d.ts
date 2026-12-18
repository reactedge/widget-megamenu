import type { MenuItem } from "./ssr.js";
export { WidgetComponent } from "./ssr.js";
export type { MenuItem } from "./ssr.js";

export interface WidgetOptions {
  container: HTMLElement;
  contract: unknown;
  bootstrap: MenuItem[];
  hydrate?: boolean;
}

export declare function Widget(options: WidgetOptions): void;
