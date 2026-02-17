'use client'

import { useState, useRef } from 'react'
import { X, Upload, FileText, AlertCircle } from 'lucide-react'
import { cn, parseCSV } from '@/lib/utils'

interface Subscription {
  id: string
  name: string
  vendor: string
  licenseCount: number
  usedLicenses: number
  costPerLicense: number
  renewalDate: string
  department: string
  category: string
}

interface ImportModalProps {
  isOpen: boolean
  onClose: () => void
  subscriptions: Subscription[]
  onImport: (subscriptionId: string, activeUsers: number) => void
}

export function ImportModal({ isOpen, onClose, subscriptions, onImport }: ImportModalProps) {
  const [selectedSubscription, setSelectedSubscription] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [fileName, setFileName] = useState('')
  const [parsing, setParsing] = useState(false)
  const [error, setError] = useState('')
  const [parsedCount, setParsedCount] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const processFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Max size is 5MB.')
      return
    }
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.json')) {
      setError('Please upload a CSV or JSON file.')
      return
    }

    setFileName(file.name)
    setError('')
    setParsing(true)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        let count = 0
        
        if (file.name.endsWith('.json')) {
          const data = JSON.parse(text)
          count = Array.isArray(data) ? data.length : 0
        } else {
          const lines = text.split('\n').filter(line => line.trim() && !line.startsWith('email'))
          count = lines.length
        }
        
        setParsedCount(count)
        setParsing(false)
      } catch (err) {
        setError('Failed to parse file. Please check the format.')
        setParsing(false)
      }
    }
    reader.readAsText(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0])
    }
  }

  const handleImport = () => {
    if (selectedSubscription && parsedCount > 0) {
      onImport(selectedSubscription, parsedCount)
      onClose()
      setFileName('')
      setParsedCount(0)
      setSelectedSubscription('')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
      <div className="bg-bg-raised border border-border-default rounded-lg w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-border-default">
          <h2 className="text-sm font-semibold text-text-primary">Import SSO Login Data</h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-bg-hover text-text-tertiary hover:text-text-primary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Select Subscription</label>
            <select
              value={selectedSubscription}
              onChange={(e) => setSelectedSubscription(e.target.value)}
              className="w-full h-8 px-2.5 rounded-md border border-border-default bg-transparent text-sm focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              <option value="">Choose a subscription...</option>
              {subscriptions.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name} ({sub.department})
                </option>
              ))}
            </select>
          </div>

          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={cn(
              'relative border-2 border-dashed rounded-lg p-6 transition-all duration-150',
              dragActive
                ? 'border-accent bg-accent/10'
                : 'border-border-default bg-bg-base hover:border-border-strong',
              fileName && 'border-solid border-success/50 bg-success/5'
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".csv,.json"
              onChange={handleChange}
              className="hidden"
            />
            
            <div className="flex flex-col items-center gap-2 text-center">
              {fileName ? (
                <>
                  <FileText className="w-8 h-8 text-success" />
                  <p className="text-sm font-medium text-text-primary">{fileName}</p>
                  <p className="text-xs text-text-secondary">
                    {parsedCount} active users detected
                  </p>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-text-tertiary" />
                  <p className="text-sm text-text-secondary">
                    Drop CSV or JSON here, or{' '}
                    <button
                      onClick={() => inputRef.current?.click()}
                      className="text-accent hover:underline"
                    >
                      browse
                    </button>
                  </p>
                  <p className="text-xs text-text-tertiary">
                    Supports: CSV with email column, JSON array
                  </p>
                </>
              )}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-error">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {parsing && (
            <div className="flex items-center justify-center gap-2 text-xs text-text-secondary">
              <div className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              Parsing file...
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={onClose}
              className="h-8 px-3 rounded-md text-sm font-medium text-text-secondary hover:bg-bg-hover transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={!selectedSubscription || !fileName || parsing}
              className="h-8 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Update Usage Data
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}