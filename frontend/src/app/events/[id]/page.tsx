"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/app-layout";
import { EventDetailView } from "@/components/events";
import { apiClient } from "@/lib/api-client";
import type { EventWithMatches } from "@/types/api";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw, Sparkles } from "lucide-react";
import toastNotifications from "@/lib/toast-utils";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  const [event, setEvent] = useState<EventWithMatches | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enriching, setEnriching] = useState(false);

  const loadEvent = async () => {
    if (!eventId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.getEventWithMatches(eventId);
      setEvent(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load event";
      setError(errorMessage);
      toastNotifications.error("Failed to load event", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [eventId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleBack = () => {
    router.push("/events");
  };

  const handleEnrichEvent = async () => {
    if (!eventId) return;

    const loadingToastId = "enriching-" + eventId;
    toastNotifications.loading("Enriching event with AI insights...", loadingToastId);

    try {
      setEnriching(true);
      setError(null);
      await apiClient.enrichEvent(eventId);

      // Reload the event to get the updated AI data
      await loadEvent();
      
      toastNotifications.dismiss(loadingToastId);
      toastNotifications.eventEnrichmentSuccess();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to enrich event";
      setError(errorMessage);
      toastNotifications.dismiss(loadingToastId);
      toastNotifications.eventEnrichmentError(errorMessage);
    } finally {
      setEnriching(false);
    }
  };

  return (
    <AppLayout title={event?.title || "Event Details"}>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={handleBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden md:inline">Back to Events</span>
            </Button>
            <div className="text-sm text-muted-foreground truncate hidden md:inline">
              Event ID: {eventId}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={handleEnrichEvent}
              disabled={loading || enriching}
              className="flex items-center gap-2"
            >
              <Sparkles
                className={`h-4 w-4 ${enriching ? "animate-pulse" : ""}`}
              />
              {enriching ? "Enriching..." : "AI Enrich"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={loadEvent}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Alerts are now handled via toast notifications */}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-2 text-muted-foreground">
              <RefreshCw className="h-4 w-4 animate-spin" />
              Loading event details...
            </div>
          </div>
        )}

        {/* Event Details */}
        {!loading && !error && event && <EventDetailView event={event} />}

        {/* Not Found State */}
        {!loading && !error && !event && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <h3 className="text-lg font-semibold mb-2">Event Not Found</h3>
            <p className="text-muted-foreground mb-4">
              The event with ID &quot;{eventId}&quot; could not be found.
            </p>
            <Button onClick={handleBack}>Back to Events</Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
