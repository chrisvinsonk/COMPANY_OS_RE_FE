import { ClerkProvider } from "@clerk/react";
import React from "react";
import { createRoot } from "react-dom/client";
import { shadcn } from "@clerk/ui/themes";
import App from "./App";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./styles.css";
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ClerkProvider
      publishableKey={publishableKey}
      afterSignOutUrl="/"
      appearance={{
        theme: shadcn,
        variables: {
          borderRadius: "8px",
          colorBackground: "#11110f",
          colorBorder: "#34332d",
          colorForeground: "#f5f2e9",
          colorInput: "#0a0a09",
          colorMuted: "#1a1915",
          colorMutedForeground: "#a7a293",
          colorNeutral: "#d4af37",
          colorPrimary: "#d4af37",
          colorPrimaryForeground: "#080808",
        },
      }}
    >
      <TooltipProvider>
        <App />
      </TooltipProvider>
    </ClerkProvider>
  </React.StrictMode>,
);