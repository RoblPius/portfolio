import React from "react";
import { createRoot } from "react-dom/client";
import App from "~/App";

import "@unocss/reset/tailwind.css";
import "uno.css";
import "~/site.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);