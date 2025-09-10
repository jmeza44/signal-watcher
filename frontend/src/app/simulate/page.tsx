import { AppLayout } from "@/components/layout/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Zap, Play } from "lucide-react"

export default function SimulatePage() {
  return (
    <AppLayout title="Event Simulation">
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="mr-2 h-5 w-5" />
                Quick Simulation
              </CardTitle>
              <CardDescription>
                Generate test events quickly using predefined templates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <Button variant="outline" className="justify-start">
                  <Play className="mr-2 h-4 w-4" />
                  Security Threat Event
                </Button>
                <Button variant="outline" className="justify-start">
                  <Play className="mr-2 h-4 w-4" />
                  Brand Mention Event
                </Button>
                <Button variant="outline" className="justify-start">
                  <Play className="mr-2 h-4 w-4" />
                  Data Breach Alert
                </Button>
                <Button variant="outline" className="justify-start">
                  <Play className="mr-2 h-4 w-4" />
                  Custom Event
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Custom Event Generator</CardTitle>
              <CardDescription>
                Create custom test events with specific parameters
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Custom event creation form will be available here.
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Simulation History</CardTitle>
              <CardDescription>
                Recent simulation runs and their results
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Simulation history and results will be displayed here.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
