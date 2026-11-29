// Global and common styles go first, so component CSS modules can override them.
import "./styles/global.css";
import "./styles/common.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./app";
import { AuthProvider } from "./contexts/auth.context";
import { ToastProvider } from "./contexts/toast.context";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
);
