import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, AlertTriangle, CheckCircle, Clock } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  trend?: string
  icon?: React.ReactNode
  variant?: "default" | "success" | "warning" | "destructive"
}

export function StatsCard({ 
  title, 
  value, 
  description, 
  trend, 
  icon, 
  variant = "default" 
}: StatsCardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "success":
        return "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-900/15"
      case "warning":
        return "border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-900/15"
      case "destructive":
        return "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/15"
      default:
        return ""
    }
  }

  return (
    <Card className={getVariantStyles()}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon && <div className="h-4 w-4 text-muted-foreground">{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
        {trend && (
          <Badge variant="secondary" className="mt-2">
            {trend}
          </Badge>
        )}
      </CardContent>
    </Card>
  )
}

export function DashboardStats() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Total Watch Lists"
        value={12}
        description="Active monitoring lists"
        trend="+2 this week"
        icon={<Activity />}
        variant="default"
      />
      <StatsCard
        title="Active Events"
        value={24}
        description="Pending review"
        trend="+5 today"
        icon={<Clock />}
        variant="warning"
      />
      <StatsCard
        title="Critical Alerts"
        value={3}
        description="Require immediate attention"
        trend="No change"
        icon={<AlertTriangle />}
        variant="destructive"
      />
      <StatsCard
        title="Resolved Today"
        value={18}
        description="Events processed"
        trend="+12%"
        icon={<CheckCircle />}
        variant="success"
      />
    </div>
  )
}
