"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { EventWithMatches } from "@/types/api";
import { 
  AlertCircle, 
  Clock, 
  Database, 
  Hash, 
  Shield,
  Target,
  Users,
  ExternalLink,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface EventDetailViewProps {
  event: EventWithMatches;
}

const severityConfig = {
  NOT_CLASSIFIED: { color: "bg-gray-500", label: "Not Classified", icon: Shield },
  LOW: { color: "bg-blue-500", label: "Low", icon: Shield },
  MEDIUM: { color: "bg-yellow-500", label: "Medium", icon: AlertCircle },
  HIGH: { color: "bg-orange-500", label: "High", icon: AlertCircle },
  CRITICAL: { color: "bg-red-500", label: "Critical", icon: AlertCircle },
};

export function EventDetailView({ event }: EventDetailViewProps) {
  const severityInfo = severityConfig[event.severity];
  const SeverityIcon = severityInfo.icon;

  const formatRawData = (data: Record<string, unknown>) => {
    if (!data) return "No raw data available";
    
    const formatted = Object.entries(data)
      .filter(([key]) => !['simulationGenerated', 'templateUsed', 'generatedAt'].includes(key))
      .map(([key, value]) => {
        if (Array.isArray(value)) {
          return `${key}: [${value.join(', ')}]`;
        }
        return `${key}: ${value}`;
      })
      .join('\n');
    
    return formatted || "No displayable data";
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Event Details */}
      <div className="lg:col-span-2 space-y-6">
        {/* Event Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-xl">{event.title}</CardTitle>
                <CardDescription>{event.description}</CardDescription>
              </div>
              <Badge 
                variant="secondary" 
                className={`${severityInfo.color} text-white`}
              >
                <SeverityIcon className="w-3 h-3 mr-1" />
                {severityInfo.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Source:</span>
                <Badge variant="outline">{event.source}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Created:</span>
                <span>{formatTimeAgo(event.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Correlation ID:</span>
                <code className="text-xs bg-muted px-1 py-0.5 rounded">{event.correlationId}</code>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Matches:</span>
                <Badge variant="secondary">{event.matchedTerms.length}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Raw Data */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Raw Event Data
            </CardTitle>
            <CardDescription>
              Original data captured from the event source
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-64 overflow-y-auto">
              <pre className="text-sm bg-muted p-4 rounded-md overflow-x-auto">
                <code>{formatRawData(event.rawData || {})}</code>
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* AI Analysis (if available) */}
        {(event.summary || event.suggestion) && (
          <Card className="border-blue-200 bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:border-blue-800 dark:from-blue-950/20 dark:to-purple-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="relative">
                  <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <Sparkles className="w-3 h-3 text-purple-500 absolute -top-1 -right-1 animate-pulse" />
                </div>
                AI Analysis
                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  <Sparkles className="w-3 h-3 mr-1" />
                  AI Generated
                </Badge>
              </CardTitle>
              <CardDescription>
                AI-generated insights and recommendations
                {event.aiProcessedAt && (
                  <span className="block mt-1 text-xs">
                    Processed {formatTimeAgo(event.aiProcessedAt)}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {event.summary && (
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-medium">Summary</h4>
                    <Sparkles className="w-4 h-4 text-blue-500 opacity-60" />
                  </div>
                  <p className="text-sm text-muted-foreground bg-white/60 dark:bg-gray-900/60 p-3 rounded-md border border-blue-100 dark:border-blue-900">
                    {event.summary}
                  </p>
                </div>
              )}
              {event.suggestion && (
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-medium">Suggestions</h4>
                    <Sparkles className="w-4 h-4 text-purple-500 opacity-60" />
                  </div>
                  <p className="text-sm text-muted-foreground bg-white/60 dark:bg-gray-900/60 p-3 rounded-md border border-purple-100 dark:border-purple-900">
                    {event.suggestion}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* AI Analysis Placeholder (when not available) */}
        {!event.summary && !event.suggestion && (
          <Card className="border-dashed border-blue-200 bg-gradient-to-br from-blue-50/30 to-purple-50/30 dark:border-blue-800/50 dark:from-blue-950/10 dark:to-purple-950/10">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <div className="relative mx-auto w-16 h-16 mb-4">
                  <Sparkles className="w-16 h-16 text-blue-300 dark:text-blue-600" />
                  <Sparkles className="w-8 h-8 text-purple-400 absolute top-0 right-0 animate-pulse" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-muted-foreground">AI Analysis Available</h3>
                <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
                  Get AI-powered insights, summary, and recommendations for this event. 
                  Click the &quot;AI Enrich&quot; button above to analyze this event.
                </p>
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Sparkles className="w-4 h-4" />
                  <span>Powered by AI</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sidebar - Matched Terms */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Matched Terms ({event.matchedTerms.length})
            </CardTitle>
            <CardDescription>
              Watch list terms that matched this event
            </CardDescription>
          </CardHeader>
          <CardContent>
            {event.matchedTerms.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No matched terms found
              </p>
            ) : (
              <div className="space-y-4">
                {event.matchedTerms.map((match) => (
                  <div key={match.id} className="border rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {match.term.termType}
                      </Badge>
                      {match.confidence && (
                        <Badge 
                          variant="secondary" 
                          className={`text-xs ${
                            match.confidence > 0.8 ? 'bg-green-100 text-green-800' :
                            match.confidence > 0.6 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}
                        >
                          {Math.round(match.confidence * 100)}%
                        </Badge>
                      )}
                    </div>
                    
                    <div>
                      <p className="font-medium text-sm">{match.term.term}</p>
                      <p className="text-xs text-muted-foreground">
                        Match Type: {match.matchType}
                      </p>
                      {match.context && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Context: &quot;{match.context}&quot;
                        </p>
                      )}
                    </div>

                    <Separator />
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium">{match.term.watchList.name}</p>
                        <p className="text-xs text-muted-foreground">Watch List</p>
                      </div>
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/watch-lists/${match.term.watchList.id}`}>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" size="sm" className="w-full justify-start">
              <Shield className="w-4 h-4 mr-2" />
              Mark as Investigated
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start">
              <AlertCircle className="w-4 h-4 mr-2" />
              Create Alert Rule
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start">
              <ExternalLink className="w-4 h-4 mr-2" />
              Export Event Data
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
