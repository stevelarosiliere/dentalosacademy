"use client"

import { useState, useEffect } from "react"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

interface ThemeToggleProps {
  className?: string
}

// Create a theme context to persist theme across pages
export function ThemeToggle({ className }: ThemeToggleProps) {
  // Initialize from localStorage if available, otherwise default to dark mode
  const [isDark, setIsDark] = useState(() => {
    // Check if we're in the browser
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme')
      // Return the saved theme if it exists, otherwise default to dark
      return savedTheme ? savedTheme === 'dark' : true
    }
    return true
  })

  useEffect(() => {
    // Save to localStorage whenever theme changes
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
    
    // Update the document class when theme changes
    document.documentElement.classList.toggle('dark', isDark)
    document.documentElement.classList.toggle('light', !isDark)
    
    // Update background and text colors
    if (isDark) {
      document.documentElement.style.setProperty('--background', '#09090b')
      document.documentElement.style.setProperty('--foreground', '#fafafa')
    } else {
      document.documentElement.style.setProperty('--background', '#ffffff')
      document.documentElement.style.setProperty('--foreground', '#09090b')
    }
  }, [isDark])

  // Apply theme on mount
  useEffect(() => {
    // Read from localStorage on initial render
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme) {
      // Update state to match localStorage
      setIsDark(savedTheme === 'dark')
    }
  }, [])

  // Toggle theme handler
  const toggleTheme = () => {
    setIsDark((prev) => !prev)
  }

  return (
    <div
      className={cn(
        "flex w-16 h-8 p-1 rounded-full cursor-pointer transition-all duration-300",
        isDark 
          ? "bg-zinc-950 border border-zinc-800" 
          : "bg-white border border-zinc-200",
        className
      )}
      onClick={toggleTheme}
      role="button"
      tabIndex={0}
    >
      <div className="flex justify-between items-center w-full">
        <div
          className={cn(
            "flex justify-center items-center w-6 h-6 rounded-full transition-transform duration-300",
            isDark 
              ? "transform translate-x-0 bg-zinc-800" 
              : "transform translate-x-8 bg-gray-200"
          )}
        >
          {isDark ? (
            <Moon 
              className="w-4 h-4 text-white" 
              strokeWidth={1.5}
            />
          ) : (
            <Sun 
              className="w-4 h-4 text-gray-700" 
              strokeWidth={1.5}
            />
          )}
        </div>
        <div
          className={cn(
            "flex justify-center items-center w-6 h-6 rounded-full transition-transform duration-300",
            isDark 
              ? "bg-transparent" 
              : "transform -translate-x-8"
          )}
        >
          {isDark ? (
            <Sun 
              className="w-4 h-4 text-gray-500" 
              strokeWidth={1.5}
            />
          ) : (
            <Moon 
              className="w-4 h-4 text-black" 
              strokeWidth={1.5}
            />
          )}
        </div>
      </div>
    </div>
  )
}