"use client";

import { Suspense } from "react";

// Force dynamic rendering since this page uses real-time features
export const dynamic = 'force-dynamic';
import { AppLayout } from "@/components/layout/app-layout";
import {
  EventsHeader,
  EventsErrorState,
  EventsEmptyState,
  EventsHeatMapLegend,
  EventsGrid,
  EventsPagination,
} from "@/components/events";
import { useEventFilters } from "@/hooks/use-event-filters";
import { useEventsData } from "@/hooks/use-events-data";
import { useRealTimeEvents } from "@/hooks/use-real-time-events";

function EventsContent() {
  const filters = useEventFilters();
  const { events, error, loading, pagination, loadEvents } =
    useEventsData(filters);
  const { notifications } = useRealTimeEvents({
    filters,
    onNewEventReceived: loadEvents,
  });

  return (
    <AppLayout title="Events">
      <div className="flex flex-col gap-y-6 h-full overflow-hidden">
        <EventsHeader
          filters={filters}
          onRefresh={loadEvents}
          isLoading={loading}
        />

        {error && <EventsErrorState error={error} />}

        {!error && !loading && events.length === 0 && <EventsEmptyState />}

        {!error && events.length > 0 && (
          <>
            <EventsHeatMapLegend />
            <EventsGrid
              events={events}
              newEventIds={notifications.map((n) => n.id)}
            />
          </>
        )}

        {pagination && (
          <EventsPagination pagination={pagination} filters={filters} />
        )}
      </div>
    </AppLayout>
  );
}

export default function EventsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EventsContent />
    </Suspense>
  );
}
