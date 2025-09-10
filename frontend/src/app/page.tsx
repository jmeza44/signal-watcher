import { AppLayout } from "@/components/layout/app-layout"
import { DashboardStats } from "@/components/dashboard/stats-cards"
import { RecentEvents } from "@/components/dashboard/recent-events"

export default function Home() {
  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6">
        <DashboardStats />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RecentEvents />
          </div>
          <div className="space-y-6">
            {/* Placeholder for additional widgets */}
            <div className="rounded-lg border-2 border-dashed border-muted-foreground/25 p-8 text-center">
              <h3 className="text-lg font-medium">Quick Actions</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Additional dashboard widgets will go here
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
