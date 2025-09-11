'use client'

import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { useRouter } from "next/navigation"
import { useState } from "react"

export function GenerateEventButton() {
  const router = useRouter()
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = async () => {
    try {
      setIsGenerating(true)
      await apiClient.generateEvent()
      router.refresh()
    } catch (error) {
      console.error(`[${new Date().toLocaleTimeString()}] [GenerateEventButton] Failed to generate event:`, error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleGenerate} disabled={isGenerating}>
      <Plus className="mr-2 h-4 w-4" />
      {isGenerating ? 'Generating...' : 'Generate Event'}
    </Button>
  )
}
