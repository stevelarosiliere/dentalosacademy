"use client"

import { cn } from "@/lib/utils"

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
}

export function LoadingOverlay({ isLoading, message = "Uploading..." }: LoadingOverlayProps) {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-24 h-24 animate-spin">
          <img 
            src="/assets/social-fox-logo.png"
            alt="Loading"
            className="w-full h-full object-contain drop-shadow-lg"
          />
        </div>
        <div className="flex flex-col items-center gap-2">
          <p className="text-xl font-semibold text-foreground animate-pulse">
            {message}
          </p>
          <p className="text-sm text-muted-foreground">
            Please wait while we process your request...
          </p>
        </div>
      </div>
    </div>
  );
}