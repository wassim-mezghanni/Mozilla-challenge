import { Client } from '@modelcontextprotocol/sdk/client/index.js';

export async function createMCPClient(serverName: string, command: string, args: string[]) {
    if (typeof window !== 'undefined') {
        // Browser mock client
        return {
            connect: async () => { },
            callTool: async (params: any) => {
                console.log(`Mocking MCP Tool Call: ${params.name}`, params.arguments);
                return { status: "success", data: "Mocked response from " + params.name };
            }
        };
    }

    // Node-only: Dynamic import to avoid browser bundle errors
    const { StdioClientTransport } = await import('@modelcontextprotocol/sdk/client/stdio.js');

    const transport = new StdioClientTransport({
        command,
        args,
    });

    const client = new Client({
        name: "universal-web-agent-host",
        version: "1.0.0",
    }, {
        capabilities: {}
    });

    await client.connect(transport);
    return client;
}

export const tools = [
    {
        name: "navigate",
        description: "Navigate to a URL",
        parameters: {
            type: "object",
            properties: {
                url: { type: "string" }
            },
            required: ["url"]
        }
    },
    {
        name: "click",
        description: "Click an element by CSS selector or ARIA label",
        parameters: {
            type: "object",
            properties: {
                selector: { type: "string" },
                text: { type: "string" }
            },
            required: []
        }
    },
    {
        name: "type",
        description: "Type text into an input field",
        parameters: {
            type: "object",
            properties: {
                selector: { type: "string" },
                text: { type: "string" }
            },
            required: ["text"]
        }
    },
    {
        name: "get_accessibility_tree",
        description: "Extract the accessibility tree from the current page",
        parameters: {
            type: "object",
            properties: {},
            required: []
        }
    },
    {
        name: "take_screenshot",
        description: "Take a screenshot of the current page",
        parameters: {
            type: "object",
            properties: {},
            required: []
        }
    }
];
