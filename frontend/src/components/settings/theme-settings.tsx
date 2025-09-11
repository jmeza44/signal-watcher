"use client"

import * as React from "react"
import { Monitor, Moon, Sun } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useThemeToggle } from "@/hooks/use-theme-toggle"

export function ThemeSettings() {
  const { theme, setTheme, resolvedTheme, mounted } = useThemeToggle()

  const themes = [
    {
      id: "light",
      name: "Light",
      description: "Light theme with bright backgrounds",
      icon: Sun,
    },
    {
      id: "dark", 
      name: "Dark",
      description: "Dark theme with dark backgrounds",
      icon: Moon,
    },
    {
      id: "system",
      name: "System",
      description: "Automatically match your system preference",
      icon: Monitor,
    },
  ]

  if (!mounted) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Customize the appearance of the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Label>Theme</Label>
            <div className="grid grid-cols-3 gap-3">
              {themes.map((themeOption) => (
                <Button
                  key={themeOption.id}
                  variant="outline"
                  className="h-20 flex-col space-y-2"
                  disabled
                >
                  <themeOption.icon className="h-5 w-5" />
                  <span className="text-sm">{themeOption.name}</span>
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          Customize the appearance of the application
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Label>Theme</Label>
          <div className="grid grid-cols-3 gap-3">
            {themes.map((themeOption) => {
              const isSelected = theme === themeOption.id
              const Icon = themeOption.icon
              
              return (
                <Button
                  key={themeOption.id}
                  variant={isSelected ? "default" : "outline"}
                  className="h-20 flex-col space-y-2"
                  onClick={() => setTheme(themeOption.id)}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-sm">{themeOption.name}</span>
                </Button>
              )
            })}
          </div>
          
          <div className="space-y-2">
            <Label className="text-sm font-medium">Current theme</Label>
            <p className="text-sm text-muted-foreground">
              {resolvedTheme === "dark" ? "Dark" : "Light"} theme is currently active
              {theme === "system" && " (following system preference)"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
