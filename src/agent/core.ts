import { getObservePrompt } from './prompts';
import { createMCPClient } from './tools';

export class WebAgent {
    private goal: string;
    private mcpClients: Record<string, any> = {};
    private isRunning: boolean = false;
    private bridge: BroadcastChannel;
    private permissionResolver: ((granted: boolean) => void) | null = null;

    constructor(goal: string) {
        this.goal = goal;
        this.bridge = new BroadcastChannel('mozilla-agent-bridge');
        this.setupBridge();
    }

    private setupBridge() {
        this.bridge.onmessage = (event) => {
            const { type, granted, action } = event.data;
            if (type === 'stop') {
                this.stop();
            } else if (type === 'permission_response') {
                if (this.permissionResolver) {
                    this.permissionResolver(granted);
                    this.permissionResolver = null;
                }
            }
        };
    }

    async init() {
        this.broadcastToHUD({ type: 'thought', content: "Connecting to browser capabilities..." });

        try {
            this.mcpClients['firefox'] = await createMCPClient(
                "firefox-devtools",
                "npx",
                ["-y", "firefox-devtools-mcp"]
            );
            this.broadcastToHUD({ type: 'thought', content: "Successfully connected to Firefox DevTools." });
        } catch (error) {
            this.broadcastToHUD({ type: 'thought', content: "Failed to connect to browser. Retrying..." });
            console.error("MCP Init Error:", error);
        }
    }

    private async requestPermission(action: string, description: string): Promise<boolean> {
        this.broadcastToHUD({ type: 'request_permission', content: action, data: { description } });
        return new Promise((resolve) => {
            this.permissionResolver = resolve;
        });
    }

    private async callLLM(prompt: string) {
        const decisions = [
            {
                thought: "I've found the Keychron Q1 Pro within budget. I'm ready to proceed to the checkout page.",
                action: { name: "navigate", params: { url: "https://www.amazon.com/gp/cart/view.html" } }
            },
            {
                thought: "I'm at the checkout. I need to click 'Place Order' to finalize the purchase. This is a high-stakes action.",
                action: { name: "click", params: { text: "Place Order" }, highStakes: true }
            }
        ];

        const index = Math.floor(Date.now() / 15000) % decisions.length;
        return decisions[index];
    }

    async step() {
        if (!this.isRunning) return;

        this.broadcastToHUD({ type: 'status', content: 'working' });

        let observation = "Checkout page detected.";
        const decision = await this.callLLM(getObservePrompt(this.goal, observation));

        this.broadcastToHUD({ type: 'thought', content: decision.thought });

        await new Promise(resolve => setTimeout(resolve, 3000));

        if (decision.action) {
            if ((decision.action as any).highStakes) {
                const description = `click the '${decision.action.params.text}' button and finalize the transaction`;
                const granted = await this.requestPermission(decision.action.name, description);

                if (!granted) {
                    this.broadcastToHUD({ type: 'thought', content: "User denied permission. Aborting high-stakes action." });
                    return;
                }
                this.broadcastToHUD({ type: 'thought', content: "Permission granted. Proceeding..." });
            }

            this.broadcastToHUD({ type: 'action', content: `${decision.action.name.toUpperCase()}` });
        }
    }

    private broadcastToHUD(message: any) {
        this.bridge.postMessage(message);
    }

    async start() {
        await this.init();
        this.isRunning = true;
        this.broadcastToHUD({ type: 'thought', content: `Goal: ${this.goal}` });

        while (this.isRunning) {
            await this.step();
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }

    stop() {
        this.isRunning = false;
        this.broadcastToHUD({ type: 'status', content: 'stopped' });
        this.broadcastToHUD({ type: 'thought', content: "Agent execution neutralized." });
    }
}
