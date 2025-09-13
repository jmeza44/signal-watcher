"use client"

import * as React from "react"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"

interface AppHeaderProps {
  title?: string
}

export function AppHeader({ title = "Dashboard" }: AppHeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <div className="flex flex-1 items-center gap-4">
        <div className="flex-1">
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>
        
        {/* Theme Toggle */}
        <ThemeToggle />
      </div>
    </header>
  )
}
