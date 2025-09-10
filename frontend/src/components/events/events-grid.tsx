import { EventCard } from "./event-card"
import type { Event } from "@/types/api"

interface EventsGridProps {
  events: Event[]
  newEventIds?: string[]
}

export function EventsGrid({ events, newEventIds = [] }: EventsGridProps) {
  return (
    <div className="flex-auto overflow-y-auto pr-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 auto-rows-fr">
        {events.map((event) => (
          <EventCard 
            key={event.id} 
            event={event} 
            isNew={newEventIds.includes(event.id)}
          />
        ))}
      </div>
    </div>
  )
}
