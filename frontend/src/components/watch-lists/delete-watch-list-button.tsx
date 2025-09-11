'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Trash2, Loader2 } from 'lucide-react'
import { apiClient } from '@/lib/api-client'

interface DeleteWatchListButtonProps {
  watchListId: string
  watchListName: string
}

export function DeleteWatchListButton({ watchListId, watchListName }: DeleteWatchListButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isConfirming, setIsConfirming] = useState(false)

  const handleDelete = () => {
    if (!isConfirming) {
      setIsConfirming(true)
      // Reset confirmation after 3 seconds
      setTimeout(() => setIsConfirming(false), 3000)
      return
    }

    startTransition(async () => {
      try {
        await apiClient.deleteWatchList(watchListId)
        router.refresh() // Refresh the page to show updated list
      } catch (error) {
        console.error(`[${new Date().toLocaleTimeString()}] [DeleteWatchListButton] Error deleting watch list:`, error)
        // You could add toast notification here
      } finally {
        setIsConfirming(false)
      }
    })
  }

  return (
    <Button
      variant={isConfirming ? "destructive" : "outline"}
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
      className={`opacity-25 group-hover:opacity-100 transition-opacity ${
        isConfirming ? 'opacity-100' : ''
      }`}
      title={isConfirming ? `Click again to delete "${watchListName}"` : 'Delete watch list'}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
      {isConfirming && !isPending && (
        <span className="ml-2 text-xs">Confirm</span>
      )}
    </Button>
  )
}
