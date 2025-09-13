"use client";

import * as React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function AppLayout({ children, title }: AppLayoutProps) {
  return (
    <SidebarProvider className="h-full">
      <AppSidebar />
      <SidebarInset className="h-full overflow-hidden">
        <div className="h-full flex flex-col">
          <AppHeader title={title} />
          <main className="flex-1 overflow-y-auto p-4 min-h-0 animate-in slide-in-from-right-4 duration-300">
            {children}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
