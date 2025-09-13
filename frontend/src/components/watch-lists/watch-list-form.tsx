'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox, ComboboxOption } from '@/components/ui/combobox'
import { Plus, Trash2, ArrowLeft, Save, Loader2, Info, HelpCircle } from 'lucide-react'
import { apiClient } from '@/lib/api-client'
import type { WatchList, CreateWatchListRequest } from '@/types/api'
import { Alert, AlertDescription } from '@/components/ui/alert'
import toastNotifications from '@/lib/toast-utils'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'

interface WatchTermForm {
  term: string
  termType: 'KEYWORD' | 'DOMAIN' | 'EMAIL' | 'BRAND' | 'REGEX'
}

interface WatchListFormProps {
  initialData?: WatchList
  mode: 'create' | 'edit'
}

const TERM_TYPES: ComboboxOption[] = [
  { value: 'KEYWORD', label: 'Keyword' },
  { value: 'DOMAIN', label: 'Domain' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'BRAND', label: 'Brand' },
  { value: 'REGEX', label: 'Regex' },
]

// Helper functions for term guidance
const getTermPlaceholder = (termType: WatchTermForm['termType']): string => {
  switch (termType) {
    case 'KEYWORD':
      return 'e.g., "product launch", "security incident"'
    case 'DOMAIN':
      return 'e.g., competitor.com, news-site.org'
    case 'EMAIL':
      return 'e.g., info@company.com, support@domain.com'
    case 'BRAND':
      return 'e.g., "YourBrand", "Company Name"'
    case 'REGEX':
      return 'e.g., \\b\\d{3}-\\d{2}-\\d{4}\\b'
    default:
      return 'Enter term to watch'
  }
}

const getTermTypeDescription = (termType: WatchTermForm['termType']): string => {
  switch (termType) {
    case 'KEYWORD':
      return 'Matches general text and phrases. Use quotes for exact phrases.'
    case 'DOMAIN':
      return 'Matches website domains and subdomains. Include full domain name.'
    case 'EMAIL':
      return 'Matches email addresses. Use * for wildcards (e.g., *@domain.com).'
    case 'BRAND':
      return 'Matches brand names with intelligent variation detection.'
    case 'REGEX':
      return 'Advanced pattern matching using regular expressions. Requires regex knowledge.'
    default:
      return 'Select a term type to see specific guidance.'
  }
}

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
    
    // Clear specific term validation error when user starts typing or changes type
    if (errors[`term_${index}`]) {
      const newErrors = { ...errors }
      delete newErrors[`term_${index}`]
      setErrors(newErrors)
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Name must be at least 3 characters long'
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Name must be less than 100 characters'
    }

    // Validate terms
    const validTerms = terms.filter(term => term.term.trim())
    if (validTerms.length === 0) {
      newErrors.terms = 'At least one valid term is required'
    }

    // Check for duplicate terms (based on database constraint: unique [term, watchListId])
    const termCounts = new Map<string, number>()
    validTerms.forEach(term => {
      const key = term.term.trim().toLowerCase()
      termCounts.set(key, (termCounts.get(key) || 0) + 1)
    })

    const duplicateTerms = Array.from(termCounts.entries()).filter(([, count]) => count > 1)
    if (duplicateTerms.length > 0) {
      newErrors.terms = `Duplicate terms found: ${duplicateTerms.map(([term]) => `"${term}"`).join(', ')}. Each term can only appear once per watch list.`
    }

    // Validate individual terms
    terms.forEach((term, index) => {
      if (term.term.trim()) {
        // Basic validation for different term types
        if (term.termType === 'EMAIL' && term.term.includes('@')) {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
          const hasWildcard = term.term.includes('*')
          if (!hasWildcard && !emailPattern.test(term.term)) {
            newErrors[`term_${index}`] = 'Invalid email format'
          }
        } else if (term.termType === 'DOMAIN') {
          const domainPattern = /^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]*\.([a-zA-Z]{2,}|[a-zA-Z]{2,}\.[a-zA-Z]{2,})$/
          if (!domainPattern.test(term.term)) {
            newErrors[`term_${index}`] = 'Invalid domain format (e.g., example.com)'
          }
        } else if (term.termType === 'REGEX') {
          try {
            new RegExp(term.term)
          } catch {
            newErrors[`term_${index}`] = 'Invalid regex pattern'
          }
        }
      }
    })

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
          toastNotifications.watchListCreateSuccess(formData.name)
        } else if (initialData) {
          await apiClient.updateWatchList(initialData.id, requestData)
          toastNotifications.watchListUpdateSuccess(formData.name)
        }

        router.push('/watch-lists')
      } catch (error) {
        console.error(`[${new Date().toLocaleTimeString()}] [WatchListForm] Error saving watch list:`, error)
        setErrors({ submit: 'Failed to save watch list. Please try again.' })
      }
    })
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {mode === 'create' ? 'Create Watch List' : 'Edit Watch List'}
            </h1>
            <p className="text-muted-foreground mt-1">
              {mode === 'create' 
                ? 'Set up monitoring for specific terms and patterns across various sources.'
                : 'Modify the configuration and terms for this watch list.'}
            </p>
          </div>
        </div>
        
        {/* Quick Stats on wider screens */}
        <div className="hidden lg:flex items-center gap-4 text-sm text-muted-foreground">
          <div className="text-right">
            <div className="font-medium">Terms: {terms.filter(t => t.term.trim()).length}</div>
            <div>Status: {formData.isActive ? 'Active' : 'Inactive'}</div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Info Alert */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Watch lists monitor specific terms across various sources. Each watch list can contain multiple terms 
            of different types (keywords, domains, emails, brands, or regex patterns). Watch lists must have unique names.
          </AlertDescription>
        </Alert>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Basic Information - Takes 1 column on large screens */}
          <div className="lg:col-span-1">
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Configure the basic settings for your watch list
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="name">
                      Name *
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Choose a unique, descriptive name for your watch list.<br />
                        Names must be unique across all watch lists.</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Company Brand Monitor, Competitor Analysis, Security Alerts"
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && (
                    <p className="text-sm text-red-500">{errors.name}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Choose a descriptive name that clearly identifies the purpose of this watch list.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="description">
                      Description
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Optional description to explain the purpose<br />
                        and scope of this watch list.</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="e.g., Monitor mentions of our brand across social media and news sites, Track competitor product launches and announcements"
                    rows={4}
                    maxLength={500}
                  />
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-muted-foreground">
                      Describe what this watch list monitors and its intended purpose.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formData.description.length}/500
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="isActive"
                      checked={formData.isActive}
                      onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked === true })}
                    />
                    <Label htmlFor="isActive" className="cursor-pointer">
                      Active
                    </Label>
                    <Badge variant={formData.isActive ? "default" : "secondary"}>
                      {formData.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Active watch lists continuously monitor for events.<br />
                        Inactive watch lists are paused and won&apos;t generate new events.</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formData.isActive 
                      ? "This watch list will actively monitor for matching events." 
                      : "This watch list is paused and will not monitor for events."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Watch Terms - Takes 2 columns on large screens */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle>Watch Terms</CardTitle>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-sm">
                        <p>Watch terms define what to monitor. Each term has a type:<br />
                        • <strong>Keyword</strong>: General text matching<br />
                        • <strong>Domain</strong>: Website domains (e.g., example.com)<br />
                        • <strong>Email</strong>: Email addresses<br />
                        • <strong>Brand</strong>: Brand names and variations<br />
                        • <strong>Regex</strong>: Regular expression patterns</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <CardDescription>
                    Add terms to monitor for this watch list. At least one term is required.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Term Type Examples */}
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Term Examples:</strong><br />
                    <strong>Keyword:</strong> &quot;product launch&quot;, &quot;data breach&quot;<br />
                    <strong>Domain:</strong> competitor.com, news-site.org<br />
                    <strong>Email:</strong> info@company.com, support@*<br />
                    <strong>Brand:</strong> &quot;YourBrand&quot;, &quot;Your Company&quot;<br />
                    <strong>Regex:</strong> \b\d{3}-\d{2}-\d{4}\b (SSN pattern)
                  </AlertDescription>
                </Alert>
                
                {errors.terms && (
                  <Alert variant="destructive">
                    <AlertDescription>{errors.terms}</AlertDescription>
                  </Alert>
                )}
                
                {/* Terms Grid - Responsive columns */}
                <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4">
                  {terms.map((term, index) => (
                    <div key={index} className="space-y-3 p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-medium">Term #{index + 1}</span>
                        <Badge variant="outline" className="text-xs">
                          {TERM_TYPES.find(t => t.value === term.termType)?.label}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <Input
                              value={term.term}
                              onChange={(e) => updateTerm(index, 'term', e.target.value)}
                              placeholder={getTermPlaceholder(term.termType)}
                              className={errors[`term_${index}`] ? 'border-red-500' : ''}
                            />
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeTerm(index)}
                            disabled={terms.length <= 1}
                            className="shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <Combobox
                          options={TERM_TYPES}
                          value={term.termType}
                          onValueChange={(value) => updateTerm(index, 'termType', value)}
                          placeholder="Select term type"
                          searchPlaceholder="Search type..."
                          className="w-full"
                          displaySearch={false}
                        />
                        
                        {errors[`term_${index}`] && (
                          <p className="text-sm text-red-500">{errors[`term_${index}`]}</p>
                        )}
                        
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {getTermTypeDescription(term.termType)}
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  {/* Add Term Card */}
                  <div 
                    className="flex items-center justify-center p-4 border-2 border-dashed border-muted-foreground/25 rounded-lg bg-muted/20 hover:bg-muted/40 hover:border-muted-foreground/40 cursor-pointer transition-colors min-h-[120px]"
                    onClick={addTerm}
                  >
                    <div className="text-center text-muted-foreground">
                      <Plus className="h-6 w-6 mx-auto mb-2" />
                      <p className="text-sm font-medium">Add Term</p>
                      <p className="text-xs">Click to add another watch term</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submit Errors - Full width on small, left column on large */}
          <div className="lg:col-span-1 space-y-4">
            {errors.submit && (
              <Alert variant="destructive">
                <AlertDescription>{errors.submit}</AlertDescription>
              </Alert>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-6 border-t">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">
              {mode === 'create' 
                ? 'Create a new watch list to start monitoring for specific terms and patterns.'
                : 'Update this watch list to modify its monitoring behavior.'}
            </p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1 sm:flex-none">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="flex-1 sm:flex-none">
              {isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {mode === 'create' ? 'Create Watch List' : 'Update Watch List'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
