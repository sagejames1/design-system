// @ts-check
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./css/site.css";
import "@brand/theme.css"; // the brand, chosen with BRAND=<name> (see vite.config.js)
import App from "./App.jsx";

createRoot(/** @type {HTMLElement} */ (document.getElementById("root"))).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
