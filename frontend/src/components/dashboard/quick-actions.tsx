import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Zap, Settings, BarChart3 } from "lucide-react";
import Link from "next/link";

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button asChild className="w-full justify-start" variant="outline">
          <Link href="/watch-lists/new">
            <Plus className="h-4 w-4 mr-2" />
            Create Watch List
          </Link>
        </Button>
        
        <Button asChild className="w-full justify-start" variant="outline">
          <Link href="/simulate">
            <Zap className="h-4 w-4 mr-2" />
            Generate Event
          </Link>
        </Button>
        
        <Button asChild className="w-full justify-start" variant="outline">
          <Link href="/ai-analytics">
            <BarChart3 className="h-4 w-4 mr-2" />
            View Analytics
          </Link>
        </Button>
        
        <Button asChild className="w-full justify-start" variant="outline">
          <Link href="/settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
