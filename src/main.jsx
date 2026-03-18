import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { AppProvider } from "./context/AppContext.jsx";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppProvider>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#1a1a28",
            color: "#e2e2e8",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(20px)",
          },
          success: {
            iconTheme: { primary: "#00e5a0", secondary: "#1a1a28" },
          },
          error: {
            iconTheme: { primary: "#ff4d6a", secondary: "#1a1a28" },
          },
        }}
      />
    </AppProvider>
  </StrictMode>,
);
