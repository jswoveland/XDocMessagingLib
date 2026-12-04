import type { LibraryRegistry } from "@vertigis/web/config";

import XDocMessagingService from "./services/XDocMessagingService";
import type { XDocMessagingServicesProperties } from "./services/XDocMessagingService";

export default function registerXDocMessagingService(registry: LibraryRegistry): void {
    registry.registerService({
        id: "XDocMessagingService",
        getService: (config) => new XDocMessagingService(config as XDocMessagingServicesProperties),
        title: "XDocMessagingService",
        itemType: "XDocMessagingService",
        // Use this setting if you want your service to load on
        // application startup. Defaults to `false`.
        loadOnStartup: true,
    }); 

    registry.registerCommand({
        name: "XDocMessagingService.postMessage",
        serviceId: "XDocMessagingService",

    });
}
