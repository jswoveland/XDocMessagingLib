import { command } from "@vertigis/web/messaging";
import { ConfigurableServiceBase, serializable, PropertyDefs, ConfigurableServiceProperties } from "@vertigis/web/services";


export interface XDocMessagingServicesProperties extends ConfigurableServiceProperties {
    allowedOrigin: string;
    windowEventWorkflowID: string;
}

export interface PostMessageCommandArg {
        target: MessageEventSource | null;
        action: string;
        payload: any;
        targetOrigin: string | null;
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

    /**
     * Posts a message to the target window or MessagePort.
     * @param arg The command argument containing the target, action, payload, and targetOrigin.
     */
    @command("XDocMessagingService.postMessage")
    protected _myCommand(arg: PostMessageCommandArg): void {
        console.log(
            `Executing 'XDocMessagingService.postMessage' with argument '${arg.action}' and payload '${JSON.stringify(arg.payload)}' to target origin '${arg.targetOrigin}'`
        );
        const _target = arg.target ?? window.opener ?? window.parent;
        if(!_target) {
            console.error("XDocMessagingService.postMessage: No target window found to post message to.");
            return;
        }
        const _targetOrigin = _target.origin ?? arg.targetOrigin ?? this._config.allowedOrigin;
        if(_target instanceof MessagePort) {
            _target.postMessage({ action: arg.action, payload: arg.payload });
        } else {
            _target.postMessage({ action: arg.action, payload: arg.payload }, _targetOrigin);
        }
    }

    private _receiveMessage(event: MessageEvent) {
        console.log("XDocMessagingService received message", event);
        if(event.origin != this._config.allowedOrigin) {

            console.log("XDocMessagingService received message from untrusted origin", event.origin);
            return;
        }
        this.messages.commands.workflow.run.execute({ id: this._config.windowEventWorkflowID, inputs: { event } }).catch((error) => {
            console.error("XDocMessagingService workflow execution failed", error);
        });
    }




}


