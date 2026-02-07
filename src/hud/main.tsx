import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { WebAgent } from '../agent/core';

const rootId = 'mozilla-agent-hud-root';
let rootElement = document.getElementById(rootId);

if (!rootElement) {
    rootElement = document.createElement('div');
    rootElement.id = rootId;
    document.body.appendChild(rootElement);
}

ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);

// Start the Browser-Native Agent
const agent = new WebAgent("Buy the Keychron Q1 Pro keyboard");
agent.start().catch(console.error);
