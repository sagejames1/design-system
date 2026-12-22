import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./css/site.css";
import "./brands/default/theme.css"; // the brand: change this one line
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
