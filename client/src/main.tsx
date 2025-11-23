import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { AuthProvider } from "@/hooks/use-auth";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";

// Production environment optimizations
if (import.meta.env.PROD) {
  // Suppress development-related console messages in production
  const originalConsoleError = console.error;
  const originalConsoleLog = console.log;
  const originalConsoleWarn = console.warn;
  
  console.error = function(...args) {
    if (args.length > 0 && typeof args[0] === 'string' && 
        (args[0].includes('vite') || args[0].includes('WebSocket') || args[0].includes('connection') || args[0].includes('[Auth]'))) {
      return;
    }
    originalConsoleError.apply(console, args);
  };

  console.log = function(...args) {
    if (args.length > 0 && typeof args[0] === 'string' && 
        (args[0].includes('vite') || args[0].includes('[Auth]') || args[0].includes('Suppressed'))) {
      return;
    }
    originalConsoleLog.apply(console, args);
  };

  console.warn = function(...args) {
    if (args.length > 0 && typeof args[0] === 'string' && 
        (args[0].includes('vite') || args[0].includes('validateDOMNesting'))) {
      return;
    }
    originalConsoleWarn.apply(console, args);
  };
}

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <App />
      <Toaster />
    </AuthProvider>
  </QueryClientProvider>
);