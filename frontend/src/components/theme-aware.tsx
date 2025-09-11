"use client"

import * as React from "react"
import { useThemeToggle } from "@/hooks/use-theme-toggle"
import { cn } from "@/lib/utils"

interface ThemeAwareProps {
  children: React.ReactNode
  lightClass?: string
  darkClass?: string
  className?: string
}

export function ThemeAware({ 
  children, 
  lightClass, 
  darkClass, 
  className 
}: ThemeAwareProps) {
  const { resolvedTheme, mounted } = useThemeToggle()

  if (!mounted) {
    return <div className={className}>{children}</div>
  }

  const themeSpecificClass = resolvedTheme === "dark" ? darkClass : lightClass

  return (
    <div className={cn(className, themeSpecificClass)}>
      {children}
    </div>
  )
}

interface ConditionalThemeProps {
  light?: React.ReactNode
  dark?: React.ReactNode
  fallback?: React.ReactNode
}

export function ConditionalTheme({ light, dark, fallback }: ConditionalThemeProps) {
  const { resolvedTheme, mounted } = useThemeToggle()

  if (!mounted) {
    return <>{fallback || light}</>
  }

  return <>{resolvedTheme === "dark" ? dark : light}</>
}
