import { AppLayout } from "@/components/layout/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertTriangle, XCircle, Clock } from "lucide-react"

interface ServiceStatus {
  name: string
  status: "healthy" | "warning" | "error" | "unknown"
  uptime: string
  lastCheck: string
}

const mockServices: ServiceStatus[] = [
  {
    name: "Backend API",
    status: "healthy",
    uptime: "99.9%",
    lastCheck: "2 minutes ago"
  },
  {
    name: "Database",
    status: "healthy", 
    uptime: "100%",
    lastCheck: "2 minutes ago"
  },
  {
    name: "AI Service",
    status: "warning",
    uptime: "95.2%",
    lastCheck: "1 minute ago"
  },
  {
    name: "Cache",
    status: "healthy",
    uptime: "99.8%",
    lastCheck: "2 minutes ago"
  }
]

function getStatusIcon(status: ServiceStatus["status"]) {
  switch (status) {
    case "healthy":
      return <CheckCircle className="h-4 w-4 text-green-500" />
    case "warning":
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />
    case "error":
      return <XCircle className="h-4 w-4 text-red-500" />
    default:
      return <Clock className="h-4 w-4 text-gray-500" />
  }
}

function getStatusBadge(status: ServiceStatus["status"]) {
  switch (status) {
    case "healthy":
      return <Badge className="bg-green-100 text-green-800">Healthy</Badge>
    case "warning":
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Warning</Badge>
    case "error":
      return <Badge variant="destructive">Error</Badge>
    default:
      return <Badge variant="outline">Unknown</Badge>
  }
}

export default function HealthPage() {
  return (
    <AppLayout title="System Health">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Service Status</CardTitle>
            <CardDescription>
              Current status of all system components
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockServices.map((service) => (
                <div key={service.name} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(service.status)}
                    <div>
                      <h4 className="font-medium">{service.name}</h4>
                      <p className="text-sm text-muted-foreground">Uptime: {service.uptime}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-muted-foreground">{service.lastCheck}</span>
                    {getStatusBadge(service.status)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>
                System performance and response times
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Performance metrics and charts will be displayed here.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Error Logs</CardTitle>
              <CardDescription>
                Recent errors and system issues
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Error logs and troubleshooting information will be available here.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
