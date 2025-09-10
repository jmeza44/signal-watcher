import { Card, CardContent } from "@/components/ui/card"

interface EventsErrorStateProps {
  error: string
}

export function EventsErrorState({ error }: EventsErrorStateProps) {
  return (
    <Card className="flex-auto border-red-200 bg-red-50">
      <CardContent className="pt-6">
        <p className="text-red-700">Error loading events: {error}</p>
      </CardContent>
    </Card>
  )
}
