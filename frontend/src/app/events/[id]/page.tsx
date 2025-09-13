"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/app-layout";
import { EventDetailView } from "@/components/events";
import { apiClient } from "@/lib/api-client";
import type { EventWithMatches } from "@/types/api";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw, Sparkles } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  const [event, setEvent] = useState<EventWithMatches | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enriching, setEnriching] = useState(false);
  const [enrichmentSuccess, setEnrichmentSuccess] = useState(false);

  const loadEvent = async () => {
    if (!eventId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.getEventWithMatches(eventId);
      setEvent(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load event");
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

    try {
      setEnriching(true);
      setError(null);
      await apiClient.enrichEvent(eventId);

      // Reload the event to get the updated AI data
      await loadEvent();
      setEnrichmentSuccess(true);

      // Hide success message after 3 seconds
      setTimeout(() => setEnrichmentSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to enrich event");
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

        {/* Success State */}
        {enrichmentSuccess && (
          <Alert className="border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200">
            <Sparkles className="h-4 w-4" />
            <AlertDescription>
              AI enrichment completed successfully! The event has been analyzed
              with new insights.
            </AlertDescription>
          </Alert>
        )}

        {/* Error State */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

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
