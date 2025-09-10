'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, ArrowLeft, Save, Loader2 } from 'lucide-react'
import { apiClient } from '@/lib/api-client'
import type { WatchList, CreateWatchListRequest } from '@/types/api'

interface WatchTermForm {
  term: string
  termType: 'KEYWORD' | 'DOMAIN' | 'EMAIL' | 'BRAND' | 'REGEX'
}

interface WatchListFormProps {
  initialData?: WatchList
  mode: 'create' | 'edit'
}

const TERM_TYPES = [
  { value: 'KEYWORD', label: 'Keyword' },
  { value: 'DOMAIN', label: 'Domain' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'BRAND', label: 'Brand' },
  { value: 'REGEX', label: 'Regex' },
] as const

export function WatchListForm({ initialData, mode }: WatchListFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    isActive: initialData?.isActive ?? true,
  })
  
  const [terms, setTerms] = useState<WatchTermForm[]>(
    initialData?.terms?.map(term => ({
      term: term.term,
      termType: term.termType as WatchTermForm['termType']
    })) || [{ term: '', termType: 'KEYWORD' as const }]
  )

  const [errors, setErrors] = useState<Record<string, string>>({})

  const addTerm = () => {
    setTerms([...terms, { term: '', termType: 'KEYWORD' }])
  }

  const removeTerm = (index: number) => {
    if (terms.length > 1) {
      setTerms(terms.filter((_, i) => i !== index))
    }
  }

  const updateTerm = (index: number, field: keyof WatchTermForm, value: string) => {
    const updatedTerms = [...terms]
    updatedTerms[index] = { ...updatedTerms[index], [field]: value }
    setTerms(updatedTerms)
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    const validTerms = terms.filter(term => term.term.trim())
    if (validTerms.length === 0) {
      newErrors.terms = 'At least one term is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    startTransition(async () => {
      try {
        const validTerms = terms.filter(term => term.term.trim())
        
        const requestData: CreateWatchListRequest & { 
          isActive?: boolean
          terms?: Array<{ term: string; termType: string }>
        } = {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          isActive: formData.isActive,
          terms: validTerms,
        }

        if (mode === 'create') {
          await apiClient.createWatchList(requestData)
        } else if (initialData) {
          await apiClient.updateWatchList(initialData.id, requestData)
        }

        router.push('/watch-lists')
      } catch (error) {
        console.error('Error saving watch list:', error)
        setErrors({ submit: 'Failed to save watch list. Please try again.' })
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">
          {mode === 'create' ? 'Create Watch List' : 'Edit Watch List'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Configure the basic settings for your watch list
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name *
              </label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter watch list name"
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="description" className="text-sm font-medium">
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter description (optional)"
                rows={3}
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="h-4 w-4"
              />
              <label htmlFor="isActive" className="text-sm font-medium">
                Active
              </label>
              <Badge variant={formData.isActive ? "default" : "secondary"}>
                {formData.isActive ? "ACTIVE" : "INACTIVE"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Watch Terms */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Watch Terms</CardTitle>
                <CardDescription>
                  Add terms to monitor for this watch list
                </CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addTerm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Term
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.terms && (
              <p className="text-sm text-red-500">{errors.terms}</p>
            )}
            
            {terms.map((term, index) => (
              <div key={index} className="flex gap-3 items-start">
                <div className="flex-1 space-y-2">
                  <Input
                    value={term.term}
                    onChange={(e) => updateTerm(index, 'term', e.target.value)}
                    placeholder="Enter term to watch"
                  />
                </div>
                <div className="w-32">
                  <select
                    value={term.termType}
                    onChange={(e) => updateTerm(index, 'termType', e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {TERM_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeTerm(index)}
                  disabled={terms.length <= 1}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Submit */}
        {errors.submit && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-700">{errors.submit}</p>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {mode === 'create' ? 'Create Watch List' : 'Update Watch List'}
          </Button>
        </div>
      </form>
    </div>
  )
}
