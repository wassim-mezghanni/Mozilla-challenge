# 🌐 Universal Web Agent: Hack Nation 2026

The **Universal Web Agent** is a sovereign, browser-based AI proxy that inverts the traditional web model. Built for the 2026 Hack Nation challenge sponsored by Mozilla, it relocates control from the server to the user, transforming the browser into an active, intelligent operating environment.

## Architectural Visualization

```mermaid
graph TD
    subgraph "User Environment (Browser)"
        HUD["Premium Agent HUD (React/Vite)"]
        Bridge["BroadcastChannel Bridge"]
        AgentCore["Agent Core (TypeScript)"]
        Memory["Local Vector Memory (SQLite-vec)"]
    end

    subgraph "Mozilla Web Agent Stack"
        API["Web Agent API (Browser Level)"]
        MCPD["mcpd (MCP Daemon)"]
        FirefoxDevTools["firefox-devtools-mcp"]
        FetchTool["fetch-mcp"]
    end

    subgraph "Sovereign Intelligence"
        LLM["Bring Your Own AI (any-llm-ts)"]
        LocalModel["Local Inference (Harbor/Ollama)"]
    end

    HUD <--> Bridge
    Bridge <--> AgentCore
    AgentCore --> Memory
    AgentCore <--> LLM
    LLM <--> LocalModel
    AgentCore <--> MCPD
    MCPD <--> FirefoxDevTools
    MCPD <--> FetchTool
    FirefoxDevTools <--> API
    API <--> Web["The Open Web"]
```


## Key Features

- **Sovereign Mode**: Unlike site-specific bots, this agent acts exclusively in the user's interest.
- **Permission Safety Gates**: High-stakes actions (financial, data sharing) require explicit user approval.
- **Accessibility-First Perception**: Uses the browser's Accessibility Tree for robust and semantic navigation.
- **Local-First Privacy**: Designed to work with local LLMs via Harbor for maximum data sovereignty.
- **Global Kill Switch**: One-click neutralization of the agent's execution loop.

## Technical Stack

- **Core**: TypeScript, Mozilla Web Agent API
- **Tooling**: Model Context Protocol (MCP), `mcpd`
- **UI**: React 18, Vite, Tailwind CSS, Lucide Icons
- **Inference**: any-llm-ts (OpenRouter/Local Ollama fallback)

## Getting Started

1.  **Install dependencies**:
    ```bash
    npm install
    ```
2.  **Ensure MCP servers are configured**:
    Check `.mcpd.toml` for tool availability.
3.  **Build and Run**:
    ```bash
    npm run build
    ```
4.  **Launch Developer Server**:
    ```bash
    npm run dev
    ```
    Access the demo at `http://localhost:5173/`.

---
*Built for Reclaiming User Sovereignty on the Web.* Hack Nation 2026 
