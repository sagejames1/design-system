import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import "./layouts.css";
import Card from "./components/card/Card.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Card title="Card">
      <p>Cards use the surface and border colors. They can hold a <a href="#">link</a>.</p>
    </Card>
  </StrictMode>,
);
