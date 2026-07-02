import React from "react";
import { createRoot } from "react-dom/client";
import OceansShop from "./OceansShop.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <OceansShop />
  </React.StrictMode>
);
