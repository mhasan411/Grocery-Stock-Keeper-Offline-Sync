import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { App } from "./App";
import "./index.css";

// Global error handler for debugging blank screen issues
window.onerror = (msg, src, line, col, err) => {
  document.getElementById("root")!.innerHTML = `
    <div style="padding:24px;font-family:sans-serif;color:#333;">
      <h2 style="color:red;">App Error</h2>
      <p>${msg}</p>
      <p style="font-size:12px;color:#666;">${src}:${line}:${col}</p>
      <pre style="font-size:11px;overflow:auto;background:#f5f5f5;padding:12px;border-radius:8px;">${err?.stack || ""}</pre>
    </div>
  `;
};

window.addEventListener("unhandledrejection", (e) => {
  document.getElementById("root")!.innerHTML = `
    <div style="padding:24px;font-family:sans-serif;color:#333;">
      <h2 style="color:red;">Async Error</h2>
      <pre style="font-size:11px;overflow:auto;background:#f5f5f5;padding:12px;border-radius:8px;">${e.reason?.stack || e.reason || "Unknown"}</pre>
    </div>
  `;
});

try {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <HashRouter>
        <App />
      </HashRouter>
    </React.StrictMode>
  );
} catch (err: any) {
  document.getElementById("root")!.innerHTML = `
    <div style="padding:24px;font-family:sans-serif;color:#333;">
      <h2 style="color:red;">Render Error</h2>
      <pre style="font-size:11px;overflow:auto;background:#f5f5f5;padding:12px;border-radius:8px;">${err?.stack || err}</pre>
    </div>
  `;
}
