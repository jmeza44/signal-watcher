import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Event } from "@/types/api";

interface EventCardProps {
  event: Event;
  isNew?: boolean;
}

function getSeverityColor(severity: Event["severity"]) {
  switch (severity) {
    case "CRITICAL":
      return "destructive";
    case "HIGH":
      return "destructive";
    case "MEDIUM":
      return "secondary";
    case "LOW":
      return "outline";
    default:
      return "outline";
  }
}

function getMatchHeatMapStyle(matchCount: number): string {
  if (matchCount === 0) return "";
  if (matchCount <= 2)
    return "bg-yellow-50 border-yellow-200 hover:bg-yellow-100 dark:bg-yellow-900/15 dark:border-yellow-700 dark:hover:bg-yellow-800/15";
  if (matchCount <= 5)
    return "bg-orange-50 border-orange-200 hover:bg-orange-100 dark:bg-orange-900/15 dark:border-orange-700 dark:hover:bg-orange-800/15";
  if (matchCount <= 10) return "bg-red-50 border-red-200 hover:bg-red-100 dark:bg-red-900/15 dark:border-red-700 dark:hover:bg-red-800/15";
  return "bg-purple-50 border-purple-200 hover:bg-purple-100 dark:bg-purple-900/15 dark:border-purple-700 dark:hover:bg-purple-800/15";
}

export function EventCard({ event, isNew = false }: EventCardProps) {
  const [animate, setAnimate] = useState(isNew);

  useEffect(() => {
    if (isNew) {
      setAnimate(true);
      const timeout = setTimeout(() => setAnimate(false), 3000); // stop after 3s
      return () => clearTimeout(timeout);
    }
  }, [isNew]);

  const baseClasses =
    "relative cursor-pointer hover:shadow-md transition-shadow flex flex-col h-full";
  const heatMapClasses = getMatchHeatMapStyle(event.matchCount);

  return (
    <Link href={`/events/${event.id}`} className="block h-full">
      <Card className={`${baseClasses} ${heatMapClasses}`}>
        <CardHeader className="pb-3 flex-initial">
          <div className="space-y-2">
            <div className="flex items-start justify-between">
              <CardTitle className="text-base leading-tight line-clamp-2 flex-1">
                {event.title}
              </CardTitle>
              {animate && (
                <Badge
                  variant="default"
                  className="absolute top-6 right-4 text-xs ml-2 bg-blue-500 animate-pulse dark:text-white"
                >
                  New
                </Badge>
              )}
            </div>
            <CardDescription className="text-sm line-clamp-3">
              {event.description || "No description available"}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Badge variant={getSeverityColor(event.severity)} className="text-xs">
              {event.severity}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0 flex-auto flex flex-col justify-end">
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>
                <strong>Source:</strong> {event.source}
              </span>
              {event.matchCount > 0 && (
                <span>
                  <strong>{event.matchCount}</strong> match
                  {event.matchCount !== 1 ? "es" : ""}
                </span>
              )}
            </div>
            <div className="flex justify-between gap-x-3 items-center">
              <span className="flex-auto truncate" title={event.correlationId}>
                <strong>ID:</strong> {event.correlationId}
              </span>
              <span className="flex-initial text-right w-max whitespace-nowrap">
                {new Date(event.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
