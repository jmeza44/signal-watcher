"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useThemeToggle } from "@/hooks/use-theme-toggle"

interface SimpleThemeToggleProps {
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
}

export function SimpleThemeToggle({ 
  variant = "outline", 
  size = "icon" 
}: SimpleThemeToggleProps) {
  const { toggleTheme, isDark, mounted } = useThemeToggle()

  if (!mounted) {
    return (
      <Button variant={variant} size={size} disabled>
        <Sun className="h-[1.2rem] w-[1.2rem]" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    )
  }

  return (
    <Button 
      variant={variant} 
      size={size}
      onClick={toggleTheme}
    >
      {isDark ? (
        <Sun className="h-[1.2rem] w-[1.2rem]" />
      ) : (
        <Moon className="h-[1.2rem] w-[1.2rem]" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
