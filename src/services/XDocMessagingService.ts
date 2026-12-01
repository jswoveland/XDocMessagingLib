import { ServiceModelProperties } from "@vertigis/web/models";
import { ConfigurableServiceBase, serializable, PropertyDefs, ConfigurableServiceProperties } from "@vertigis/web/services";


export interface XDocMessagingServicesProperties extends ConfigurableServiceProperties {
    allowedOrigin: string;
    windowEventWorkflowID: string;
}

@serializable
export default class XDocMessagingService extends ConfigurableServiceBase<XDocMessagingServicesProperties> {
    // Service config
    _config: XDocMessagingServicesProperties;

    public constructor(config: XDocMessagingServicesProperties) {
        super();
        this._config = config;
    }
    protected override async _onInitialize() {
        await super._onInitialize();
        if (!this._config?.allowedOrigin || !this._config?.windowEventWorkflowID) {
            throw new Error("XDocMessagingService requires allowedOrigin and windowEventWorkflowID to be set in the app.json");
        }
        const messageEventHandler = (event: MessageEvent<any>) => this._receiveMessage(event);
        // Register for post messages.
        window.addEventListener("message", messageEventHandler, false);
    }

    protected override _getSerializableProperties(): PropertyDefs<XDocMessagingServicesProperties> {
        const props = super._getSerializableProperties();

        return {
            ...props,
            allowedOrigin: {
                serializeModes: ["initial"],
                default: "",
            },
            windowEventWorkflowID: {
                serializeModes: ["initial"],
                default: "",
            },
        };
    }

    private _receiveMessage(event: MessageEvent) {
        // eslint-disable-next-line no-debugger
        console.log("XDocMessagingService received message", event);
       // const data = event.data;
       // let eventJson;
        if(event.origin != this._config.allowedOrigin) {

            console.log("XDocMessagingService received message from untrusted origin", event.origin);
            return;
        }
        // try {
        //     eventJson = JSON.stringify(event);
        // } catch (e) {
        //     console.log("Cannot parse event object", e);
        //     return;
        // }
        // eslint-disable-next-line no-void
        void this.messages.commands.workflow.run.execute({ id: this._config.windowEventWorkflowID, inputs: { event } });

        // if(data && event.origin != this._config.allowedOrigin) {
        //     if (typeof event.data == 'string') {
        //         try {
        //             dataObj = JSON.parse(event.data);
        //         } catch (e) {
        //             console.log("Cannot parse event data", e);
        //             return;
        //         }
        //     } else {
        //         console.log("Cannot parse event data");
        //         return;
        //     }
        // }
    }


}