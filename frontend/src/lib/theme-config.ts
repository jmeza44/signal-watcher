"use client"

import { useThemeToggle } from "@/hooks/use-theme-toggle"

export interface ThemeConfig {
  name: string
  value: string
  description: string
  colors: {
    primary: string
    background: string
    foreground: string
  }
}

export const THEME_CONFIGS: ThemeConfig[] = [
  {
    name: "Light",
    value: "light", 
    description: "Clean light theme with bright backgrounds",
    colors: {
      primary: "oklch(0.205 0 0)",
      background: "oklch(1 0 0)",
      foreground: "oklch(0.145 0 0)",
    },
  },
  {
    name: "Dark",
    value: "dark",
    description: "Comfortable dark theme for low-light environments",
    colors: {
      primary: "oklch(0.922 0 0)",
      background: "oklch(0.145 0 0)",
      foreground: "oklch(0.985 0 0)",
    },
  },
  {
    name: "System",
    value: "system",
    description: "Automatically follows your system preference",
    colors: {
      primary: "oklch(0.205 0 0)",
      background: "oklch(1 0 0)",
      foreground: "oklch(0.145 0 0)",
    },
  },
]

export function useThemeConfig() {
  const { theme, resolvedTheme } = useThemeToggle()
  
  const currentConfig = THEME_CONFIGS.find(config => config.value === theme) || THEME_CONFIGS[0]
  const resolvedConfig = THEME_CONFIGS.find(config => config.value === resolvedTheme) || THEME_CONFIGS[0]
  
  return {
    currentConfig,
    resolvedConfig,
    allConfigs: THEME_CONFIGS,
  }
}
