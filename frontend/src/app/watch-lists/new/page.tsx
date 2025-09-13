"use client";

import { AppLayout } from '@/components/layout/app-layout'
import { WatchListForm } from '@/components/watch-lists/watch-list-form'

export default function NewWatchListPage() {
  return (
    <AppLayout title="Create Watch List">
      <WatchListForm mode="create" />
    </AppLayout>
  )
}
