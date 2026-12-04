import { renderToString } from 'react-dom/server';
import type { ReactEdgeRuntimeConfig } from "@reactedge/public-api/runtime.ts";
import type { WidgetConfig } from "../config/Config.ts";
import { WidgetView } from "../view/WidgetView.tsx";
import { WIDGET_ID } from "../config/Config.ts";

export const renderHtml = (
    config: WidgetConfig,
    runtime: Pick<ReactEdgeRuntimeConfig, "rendering"> | undefined,
    bootstrap: unknown,
): string => {
    return renderToString(
        <div className={`reactedge-${WIDGET_ID}`}>
            {runtime?.rendering?.userAgent !== "mobile" && <WidgetView contract={config} bootstrap={bootstrap} />}
        </div>
    );
};
