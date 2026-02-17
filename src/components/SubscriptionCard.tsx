'use client'

import { useState } from 'react'
import { Edit2, Trash2, Users, Calendar, DollarSign, TrendingDown } from 'lucide-react'
import { cn, formatCurrency, calculateWastedSpend, calculateUtilizationRate, formatDate } from '@/lib/utils'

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

interface SubscriptionCardProps {
  subscription: Subscription
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function SubscriptionCard({ subscription, onEdit, onDelete }: SubscriptionCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const wastedSpend = calculateWastedSpend(subscription.licenseCount, subscription.usedLicenses, subscription.costPerLicense)
  const utilizationRate = calculateUtilizationRate(subscription.usedLicenses, subscription.licenseCount)
  const totalCost = subscription.licenseCount * subscription.costPerLicense

  const handleDelete = () => {
    setIsDeleting(true)
    setTimeout(() => {
      onDelete(subscription.id)
    }, 150)
  }

  return (
    <div
      className={cn(
        'bg-bg-raised border border-border-default rounded-lg p-4 transition-all duration-150',
        'hover:border-border-strong hover:bg-bg-hover',
        isDeleting && 'opacity-0 scale-95'
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-sm text-text-primary">{subscription.name}</h3>
          <p className="text-xs text-text-secondary mt-0.5">{subscription.vendor}</p>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(subscription.id)}
            className="p-1.5 rounded-md text-text-tertiary hover:text-text-primary hover:bg-bg-active transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleDelete}
            className="p-1.5 rounded-md text-text-tertiary hover:text-error hover:bg-error/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Users className="w-3.5 h-3.5 text-text-tertiary" />
          <span className="text-xs text-text-secondary">
            {subscription.usedLicenses}/{subscription.licenseCount} seats
          </span>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign className="w-3.5 h-3.5 text-text-tertiary" />
          <span className="text-xs text-text-secondary font-variant-numeric">
            {formatCurrency(subscription.costPerLicense)}/mo
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-text-tertiary" />
          <span className="text-xs text-text-secondary">{formatDate(subscription.renewalDate)}</span>
        </div>
        <div className="flex items-center gap-2">
          <TrendingDown className="w-3.5 h-3.5 text-error" />
          <span className="text-xs text-error font-variant-numeric font-medium">
            {formatCurrency(wastedSpend)}/mo wasted
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-text-secondary">Utilization</span>
          <span className={cn(
            'font-medium font-variant-numeric',
            utilizationRate < 50 ? 'text-error' : utilizationRate < 80 ? 'text-warning' : 'text-success'
          )}>
            {utilizationRate}%
          </span>
        </div>
        <div className="h-1.5 bg-bg-base rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              utilizationRate < 50 ? 'bg-error' : utilizationRate < 80 ? 'bg-warning' : 'bg-success'
            )}
            style={{ width: `${utilizationRate}%` }}
          />
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-border-default flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-text-tertiary font-medium">
          {subscription.department}
        </span>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-bg-overlay text-text-secondary">
          {subscription.category}
        </span>
      </div>
    </div>
  )
}