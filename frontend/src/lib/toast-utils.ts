import { toast } from 'sonner'

export const toastNotifications = {
  success: (message: string, description?: string) => {
    toast.success(message, {
      description,
      duration: 4000,
    })
  },

  error: (message: string, description?: string) => {
    toast.error(message, {
      description,
      duration: 6000,
    })
  },

  warning: (message: string, description?: string) => {
    toast.warning(message, {
      description,
      duration: 5000,
    })
  },

  info: (message: string, description?: string) => {
    toast.info(message, {
      description,
      duration: 4000,
    })
  },

  loading: (message: string, id?: string) => {
    toast.loading(message, {
      id,
      duration: Infinity, // Loading toasts should be manually dismissed
    })
    return id || message // Return the id for dismissal
  },

  dismiss: (id?: string) => {
    if (id) {
      toast.dismiss(id)
    } else {
      toast.dismiss()
    }
  },

  // Event-specific notifications
  eventEnrichmentSuccess: () => {
    toast.success('AI enrichment completed successfully!', {
      description: 'The event has been analyzed with new insights.',
      duration: 5000,
    })
  },

  eventEnrichmentError: (error: string) => {
    toast.error('AI enrichment failed', {
      description: error,
      duration: 6000,
    })
  },

  eventUpdateSuccess: () => {
    toast.success('Event updated successfully', {
      duration: 3000,
    })
  },

  eventDeleteSuccess: () => {
    toast.success('Event deleted successfully', {
      duration: 3000,
    })
  },

  watchListCreateSuccess: (name: string) => {
    toast.success('Watch list created', {
      description: `"${name}" has been created successfully.`,
      duration: 4000,
    })
  },

  watchListUpdateSuccess: (name: string) => {
    toast.success('Watch list updated', {
      description: `"${name}" has been updated successfully.`,
      duration: 4000,
    })
  },

  watchListDeleteSuccess: (name: string) => {
    toast.success('Watch list deleted', {
      description: `"${name}" has been deleted successfully.`,
      duration: 4000,
    })
  },

  watchTermCreateSuccess: (term: string) => {
    toast.success('Watch term added', {
      description: `"${term}" is now being monitored.`,
      duration: 4000,
    })
  },

  watchTermDeleteSuccess: (term: string) => {
    toast.success('Watch term removed', {
      description: `"${term}" is no longer being monitored.`,
      duration: 4000,
    })
  },

  settingsSaveSuccess: () => {
    toast.success('Settings saved successfully', {
      duration: 3000,
    })
  },

  settingsSaveError: (error: string) => {
    toast.error('Failed to save settings', {
      description: error,
      duration: 5000,
    })
  },

  networkError: () => {
    toast.error('Network error', {
      description: 'Please check your connection and try again.',
      duration: 5000,
    })
  },

  unauthorized: () => {
    toast.error('Unauthorized access', {
      description: 'Please check your permissions.',
      duration: 5000,
    })
  },

  genericError: (error: string) => {
    toast.error('An error occurred', {
      description: error,
      duration: 5000,
    })
  }
}

export default toastNotifications
