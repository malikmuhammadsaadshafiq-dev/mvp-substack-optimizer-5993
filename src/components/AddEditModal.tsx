'use client'

import { useState, useEffect } from 'react'
import { X, Building2, Users, DollarSign, Calendar, Tag } from 'lucide-react'
import { cn } from '@/lib/utils'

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

interface AddEditModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: Omit<Subscription, 'id'>) => void
  editingSubscription: Subscription | null
}

export function AddEditModal({ isOpen, onClose, onSubmit, editingSubscription }: AddEditModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    vendor: '',
    licenseCount: 0,
    usedLicenses: 0,
    costPerLicense: 0,
    renewalDate: '',
    department: 'Engineering',
    category: 'Productivity',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (editingSubscription) {
      setFormData({
        name: editingSubscription.name,
        vendor: editingSubscription.vendor,
        licenseCount: editingSubscription.licenseCount,
        usedLicenses: editingSubscription.usedLicenses,
        costPerLicense: editingSubscription.costPerLicense,
        renewalDate: editingSubscription.renewalDate,
        department: editingSubscription.department,
        category: editingSubscription.category,
      })
    } else {
      setFormData({
        name: '',
        vendor: '',
        licenseCount: 0,
        usedLicenses: 0,
        costPerLicense: 0,
        renewalDate: '',
        department: 'Engineering',
        category: 'Productivity',
      })
    }
    setErrors({})
  }, [editingSubscription, isOpen])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = 'Subscription name is required'
    if (!formData.vendor.trim()) newErrors.vendor = 'Vendor is required'
    if (formData.licenseCount <= 0) newErrors.licenseCount = 'Must have at least 1 license'
    if (formData.usedLicenses < 0) newErrors.usedLicenses = 'Cannot be negative'
    if (formData.usedLicenses > formData.licenseCount) newErrors.usedLicenses = 'Cannot exceed total licenses'
    if (formData.costPerLicense <= 0) newErrors.costPerLicense = 'Cost must be greater than 0'
    if (!formData.renewalDate) newErrors.renewalDate = 'Renewal date is required'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(formData)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
      <div className="bg-bg-raised border border-border-default rounded-lg w-full max-w-lg max-h-[90vh] overflow-auto shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-border-default">
          <h2 className="text-sm font-semibold text-text-primary">
            {editingSubscription ? 'Edit Subscription' : 'Add Subscription'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-bg-hover text-text-tertiary hover:text-text-primary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                <Tag className="w-3 h-3" />
                Subscription Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Slack Business+"
                className={cn(
                  'w-full h-8 px-2.5 rounded-md border bg-transparent text-sm transition-all',
                  errors.name
                    ? 'border-error focus:border-error focus:ring-2 focus:ring-error/20'
                    : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/20'
                )}
              />
              {errors.name && <p className="text-xs text-error">{errors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                <Building2 className="w-3 h-3" />
                Vendor
              </label>
              <input
                type="text"
                value={formData.vendor}
                onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                placeholder="e.g., Slack Technologies"
                className={cn(
                  'w-full h-8 px-2.5 rounded-md border bg-transparent text-sm transition-all',
                  errors.vendor
                    ? 'border-error focus:border-error focus:ring-2 focus:ring-error/20'
                    : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/20'
                )}
              />
              {errors.vendor && <p className="text-xs text-error">{errors.vendor}</p>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                <Users className="w-3 h-3" />
                Total Licenses
              </label>
              <input
                type="number"
                value={formData.licenseCount || ''}
                onChange={(e) => setFormData({ ...formData, licenseCount: parseInt(e.target.value) || 0 })}
                placeholder="e.g., 150"
                className={cn(
                  'w-full h-8 px-2.5 rounded-md border bg-transparent text-sm transition-all font-variant-numeric',
                  errors.licenseCount
                    ? 'border-error focus:border-error focus:ring-2 focus:ring-error/20'
                    : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/20'
                )}
              />
              {errors.licenseCount && <p className="text-xs text-error">{errors.licenseCount}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                <Users className="w-3 h-3" />
                Used Licenses
              </label>
              <input
                type="number"
                value={formData.usedLicenses || ''}
                onChange={(e) => setFormData({ ...formData, usedLicenses: parseInt(e.target.value) || 0 })}
                placeholder="e.g., 142"
                className={cn(
                  'w-full h-8 px-2.5 rounded-md border bg-transparent text-sm transition-all font-variant-numeric',
                  errors.usedLicenses
                    ? 'border-error focus:border-error focus:ring-2 focus:ring-error/20'
                    : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/20'
                )}
              />
              {errors.usedLicenses && <p className="text-xs text-error">{errors.usedLicenses}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                <DollarSign className="w-3 h-3" />
                Cost per License
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.costPerLicense || ''}
                onChange={(e) => setFormData({ ...formData, costPerLicense: parseFloat(e.target.value) || 0 })}
                placeholder="e.g., 8.75"
                className={cn(
                  'w-full h-8 px-2.5 rounded-md border bg-transparent text-sm transition-all font-variant-numeric',
                  errors.costPerLicense
                    ? 'border-error focus:border-error focus:ring-2 focus:ring-error/20'
                    : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/20'
                )}
              />
              {errors.costPerLicense && <p className="text-xs text-error">{errors.costPerLicense}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
                <Calendar className="w-3 h-3" />
                Renewal Date
              </label>
              <input
                type="date"
                value={formData.renewalDate}
                onChange={(e) => setFormData({ ...formData, renewalDate: e.target.value })}
                className={cn(
                  'w-full h-8 px-2.5 rounded-md border bg-transparent text-sm transition-all',
                  errors.renewalDate
                    ? 'border-error focus:border-error focus:ring-2 focus:ring-error/20'
                    : 'border-border-default focus:border-accent focus:ring-2 focus:ring-accent/20'
                )}
              />
              {errors.renewalDate && <p className="text-xs text-error">{errors.renewalDate}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary">Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full h-8 px-2.5 rounded-md border border-border-default bg-transparent text-sm focus:border-accent focus:ring-2 focus:ring-accent/20"
              >
                <option value="Engineering">Engineering</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
                <option value="Product">Product</option>
                <option value="Company-wide">Company-wide</option>
                <option value="Creative">Creative</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full h-8 px-2.5 rounded-md border border-border-default bg-transparent text-sm focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              <option value="Communication">Communication</option>
              <option value="Video Conferencing">Video Conferencing</option>
              <option value="Design">Design</option>
              <option value="Productivity">Productivity</option>
              <option value="Development">Development</option>
              <option value="CRM">CRM</option>
              <option value="Marketing">Marketing</option>
              <option value="Analytics">Analytics</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-border-default">
            <button
              type="button"
              onClick={onClose}
              className="h-8 px-3 rounded-md text-sm font-medium text-text-secondary hover:bg-bg-hover transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-8 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors shadow-[0_2px_8px_rgba(99,102,241,0.3)]"
            >
              {editingSubscription ? 'Update' : 'Add'} Subscription
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}