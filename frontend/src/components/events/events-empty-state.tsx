import { Card, CardContent } from "@/components/ui/card"

export function EventsEmptyState() {
  return (
    <Card className='flex-auto'>
      <CardContent className="pt-6 text-center">
        <p className="text-muted-foreground">
          No events found. Try adjusting your filters or generate a new event.
        </p>
      </CardContent>
    </Card>
  )
}
