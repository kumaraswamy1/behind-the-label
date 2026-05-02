import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ErrorBoundary } from "./ErrorBoundary";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <ErrorBoundary>
            <App />
            <SpeedInsights />
        </ErrorBoundary>
    </React.StrictMode>
);
