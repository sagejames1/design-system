// @ts-check
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./css/site.css"; // also imports the brand, chosen with BRAND in vite.config.js
import App from "./App.jsx";

createRoot(/** @type {HTMLElement} */ (document.getElementById("root"))).render(
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>,
);
