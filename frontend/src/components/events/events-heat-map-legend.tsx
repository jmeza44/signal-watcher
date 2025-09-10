export function EventsHeatMapLegend() {
  return (
    <div className="text-xs text-muted-foreground flex items-center space-x-4">
      <span>Event highlighting:</span>
      <div className="flex items-center space-x-2">
        <div className="w-3 h-3 bg-yellow-50 border border-yellow-200 rounded"></div>
        <span>1-2 matches</span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="w-3 h-3 bg-orange-50 border border-orange-200 rounded"></div>
        <span>3-5 matches</span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="w-3 h-3 bg-red-50 border border-red-200 rounded"></div>
        <span>6-10 matches</span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="w-3 h-3 bg-purple-50 border border-purple-200 rounded"></div>
        <span>10+ matches</span>
      </div>
    </div>
  )
}
