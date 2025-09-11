import { AppLayout } from '@/components/layout/app-layout'
import { WatchListForm } from '@/components/watch-lists/watch-list-form'
import { apiClient } from '@/lib/api-client'
import { notFound } from 'next/navigation'
import type { WatchList } from '@/types/api'

interface EditWatchListPageProps {
  params: Promise<{ id: string }>
}

export default async function EditWatchListPage({ params }: EditWatchListPageProps) {
  const { id } = await params
  
  let watchList: WatchList | null = null
  
  try {
    const response = await apiClient.getWatchListById(id)
    watchList = response.data
  } catch (error) {
    console.error(`[${new Date().toLocaleTimeString()}] [EditWatchListPage] Error fetching watch list:`, error)
    notFound()
  }

  return (
    <AppLayout title="Edit Watch List">
      <WatchListForm mode="edit" initialData={watchList} />
    </AppLayout>
  )
}
