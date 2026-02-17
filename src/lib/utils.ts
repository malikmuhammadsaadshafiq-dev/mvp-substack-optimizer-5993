import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function calculateWastedSpend(licenseCount: number, usedLicenses: number, costPerLicense: number): number {
  return (licenseCount - usedLicenses) * costPerLicense
}

export function calculateUtilizationRate(used: number, total: number): number {
  if (total === 0) return 0
  return Math.round((used / total) * 100)
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function parseCSV(text: string): string[] {
  const lines = text.split('\n').filter(line => line.trim())
  return lines.map(line => line.split(',')[0].trim())
}