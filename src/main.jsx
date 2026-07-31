import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "stretch" }}>
      <div style={{ margin: "auto", width: "100%", maxWidth: 1200, padding: 16 }}>
        <App />
      </div>
    </div>
  </React.StrictMode>
);
