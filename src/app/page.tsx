'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Download, Filter, Moon, Sun, User, LogOut } from 'lucide-react'
import { Sidebar } from '@/components/Sidebar'
import { SubscriptionCard } from '@/components/SubscriptionCard'
import { AddEditModal } from '@/components/AddEditModal'
import { ImportModal } from '@/components/ImportModal'
import { Toast } from '@/components/Toast'
import { SkeletonCard } from '@/components/SkeletonCard'
import { cn, formatCurrency, calculateWastedSpend, calculateUtilizationRate } from '@/lib/utils'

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

const initialSubscriptions: Subscription[] = [
  { id: '1', name: 'Slack Business+', vendor: 'Slack Technologies', licenseCount: 150, usedLicenses: 142, costPerLicense: 8.75, renewalDate: '2024-06-15', department: 'Engineering', category: 'Communication' },
  { id: '2', name: 'Zoom Pro', vendor: 'Zoom Video Communications', licenseCount: 200, usedLicenses: 165, costPerLicense: 14.99, renewalDate: '2024-07-22', department: 'Company-wide', category: 'Video Conferencing' },
  { id: '3', name: 'Figma Professional', vendor: 'Figma', licenseCount: 45, usedLicenses: 38, costPerLicense: 45.00, renewalDate: '2024-05-10', department: 'Design', category: 'Design' },
  { id: '4', name: 'Notion Enterprise', vendor: 'Notion Labs', licenseCount: 120, usedLicenses: 89, costPerLicense: 10.00, renewalDate: '2024-08-30', department: 'Product', category: 'Productivity' },
  { id: '5', name: 'GitHub Team', vendor: 'GitHub', licenseCount: 80, usedLicenses: 78, costPerLicense: 21.00, renewalDate: '2024-09-12', department: 'Engineering', category: 'Development' },
  { id: '6', name: 'Salesforce Professional', vendor: 'Salesforce', licenseCount: 60, usedLicenses: 52, costPerLicense: 165.00, renewalDate: '2024-11-05', department: 'Sales', category: 'CRM' },
  { id: '7', name: 'HubSpot Marketing Hub', vendor: 'HubSpot', licenseCount: 25, usedLicenses: 19, costPerLicense: 800.00, renewalDate: '2024-10-18', department: 'Marketing', category: 'Marketing' },
  { id: '8', name: 'Jira Software', vendor: 'Atlassian', licenseCount: 90, usedLicenses: 71, costPerLicense: 7.75, renewalDate: '2024-06-30', department: 'Engineering', category: 'Development' },
  { id: '9', name: 'Adobe Creative Cloud', vendor: 'Adobe', licenseCount: 12, usedLicenses: 9, costPerLicense: 54.99, renewalDate: '2024-12-01', department: 'Creative', category: 'Design' },
  { id: '10', name: 'Datadog Pro', vendor: 'Datadog', licenseCount: 50, usedLicenses: 48, costPerLicense: 31.00, renewalDate: '2024-07-15', department: 'Engineering', category: 'Analytics' },
  { id: '11', name: 'Linear', vendor: 'Linear', licenseCount: 40, usedLicenses: 37, costPerLicense: 8.00, renewalDate: '2024-08-20', department: 'Product', category: 'Productivity' },
  { id: '12', name: 'Vercel Pro', vendor: 'Vercel', licenseCount: 20, usedLicenses: 15, costPerLicense: 20.00, renewalDate: '2024-09-01', department: 'Engineering', category: 'Development' },
]

export default function Home() {
  const [activeTab, setActiveTab] = useState('home')
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('wasted')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [darkMode, setDarkMode] = useState(true)
  const [userName, setUserName] = useState('Alex Morgan')

  useEffect(() => {
    const saved = localStorage.getItem('subscriptions')
    const savedDark = localStorage.getItem('darkMode')
    const savedName = localStorage.getItem('userName')
    
    if (saved) {
      setSubscriptions(JSON.parse(saved))
    } else {
      setSubscriptions(initialSubscriptions)
    }
    
    if (savedDark !== null) {
      setDarkMode(savedDark === 'true')
    }
    if (savedName) {
      setUserName(savedName)
    }
    
    const timer = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('subscriptions', JSON.stringify(subscriptions))
    }
  }, [subscriptions, loading])

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString())
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('userName', userName)
  }, [userName])

  const filteredSubscriptions = subscriptions
    .filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.department.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'wasted') {
        const wastedA = calculateWastedSpend(a.licenseCount, a.usedLicenses, a.costPerLicense)
        const wastedB = calculateWastedSpend(b.licenseCount, b.usedLicenses, b.costPerLicense)
        return wastedB - wastedA
      }
      if (sortBy === 'renewal') return new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime()
      if (sortBy === 'utilization') return calculateUtilizationRate(b.usedLicenses, b.licenseCount) - calculateUtilizationRate(a.usedLicenses, a.licenseCount)
      if (sortBy === 'cost') return (b.licenseCount * b.costPerLicense) - (a.licenseCount * a.costPerLicense)
      return 0
    })

  const handleDelete = (id: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== id))
    setToast({ message: 'Subscription removed successfully', type: 'success' })
  }

  const handleSave = (data: Omit<Subscription, 'id'>) => {
    if (editingId) {
      setSubscriptions(prev => prev.map(s => s.id === editingId ? { ...data, id: editingId } : s))
      setToast({ message: 'Subscription updated successfully', type: 'success' })
    } else {
      setSubscriptions(prev => [...prev, { ...data, id: Math.random().toString(36).substr(2, 9) }])
      setToast({ message: 'Subscription added successfully', type: 'success' })
    }
    setIsModalOpen(false)
    setEditingId(null)
  }

  const handleEdit = (id: string) => {
    setEditingId(id)
    setIsModalOpen(true)
  }

  const handleAdd = () => {
    setEditingId(null)
    setIsModalOpen(true)
  }

  const handleImport = (subscriptionId: string, activeUsers: number) => {
    setSubscriptions(prev => prev.map(s => 
      s.id === subscriptionId ? { ...s, usedLicenses: Math.min(activeUsers, s.licenseCount) } : s
    ))
    setToast({ message: `Updated utilization data for ${activeUsers} active users`, type: 'success' })
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(subscriptions, null, 2)
    navigator.clipboard.writeText(dataStr)
    setToast({ message: 'Data copied to clipboard', type: 'success' })
  }

  const stats = {
    totalSubscriptions: subscriptions.length,
    totalSpend: subscriptions.reduce((acc, s) => acc + (s.licenseCount * s.costPerLicense), 0),
    totalWasted: subscriptions.reduce((acc, s) => acc + calculateWastedSpend(s.licenseCount, s.usedLicenses, s.costPerLicense), 0),
    avgUtilization: subscriptions.length > 0 
      ? Math.round(subscriptions.reduce((acc, s) => acc + calculateUtilizationRate(s.usedLicenses, s.licenseCount), 0) / subscriptions.length)
      : 0
  }

  const editingSubscription = editingId ? subscriptions.find(s => s.id === editingId) || null : null

  return (
    <div className="flex h-screen bg-bg-base">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 overflow-auto">
        {activeTab === 'home' && (
          <div className="p-6 max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-lg font-semibold text-text-primary tracking-tight">Subscriptions</h1>
                <p className="text-sm text-text-secondary mt-0.5">Manage your SaaS licenses and track utilization</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsImportOpen(true)}
                  className="h-8 px-3 rounded-md border border-border-default text-sm font-medium text-text-secondary hover:bg-bg-raised hover:border-border-strong transition-all flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  Import SSO
                </button>
                <button
                  onClick={handleAdd}
                  className="h-8 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-all shadow-[0_2px_8px_rgba(99,102,241,0.3)] flex items-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Subscription
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                <input
                  type="text"
                  placeholder="Search subscriptions, vendors, or departments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-md border border-border-default bg-bg-raised text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-text-tertiary" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 px-3 rounded-md border border-border-default bg-bg-raised text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/20"
                >
                  <option value="wasted">Sort by Wasted Spend</option>
                  <option value="renewal">Sort by Renewal Date</option>
                  <option value="utilization">Sort by Utilization</option>
                  <option value="cost">Sort by Total Cost</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : filteredSubscriptions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-full bg-bg-raised flex items-center justify-center mb-4">
                  <Search className="w-6 h-6 text-text-tertiary" />
                </div>
                <h3 className="text-sm font-medium text-text-primary mb-1">No subscriptions found</h3>
                <p className="text-sm text-text-secondary mb-4">Get started by adding your first SaaS subscription</p>
                <button
                  onClick={handleAdd}
                  className="h-8 px-4 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
                >
                  Add your first subscription
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSubscriptions.map((subscription) => (
                  <SubscriptionCard
                    key={subscription.id}
                    subscription={subscription}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="p-6 max-w-6xl mx-auto">
            <div className="mb-6">
              <h1 className="text-lg font-semibold text-text-primary tracking-tight">Dashboard</h1>
              <p className="text-sm text-text-secondary mt-0.5">Overview of your SaaS spend and utilization metrics</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-xs text-text-secondary mb-1">Total Subscriptions</p>
                <p className="text-2xl font-semibold text-text-primary font-variant-numeric">{stats.totalSubscriptions}</p>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-xs text-text-secondary mb-1">Monthly Spend</p>
                <p className="text-2xl font-semibold text-text-primary font-variant-numeric">{formatCurrency(stats.totalSpend)}</p>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-xs text-text-secondary mb-1">Wasted Spend</p>
                <p className="text-2xl font-semibold text-error font-variant-numeric">{formatCurrency(stats.totalWasted)}</p>
                <p className="text-xs text-text-tertiary mt-1">
                  {stats.totalSpend > 0 ? Math.round((stats.totalWasted / stats.totalSpend) * 100) : 0}% of total
                </p>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-xs text-text-secondary mb-1">Avg Utilization</p>
                <p className="text-2xl font-semibold text-success font-variant-numeric">{stats.avgUtilization}%</p>
              </div>
            </div>

            <div className="bg-bg-raised border border-border-default rounded-lg p-4">
              <h3 className="text-sm font-semibold text-text-primary mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {subscriptions.slice(0, 5).map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between py-2 border-b border-border-default last:border-0">
                    <div>
                      <p className="text-sm text-text-primary">{sub.name}</p>
                      <p className="text-xs text-text-secondary">{sub.department} • Renewal on {sub.renewalDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-text-primary font-variant-numeric">
                        {calculateUtilizationRate(sub.usedLicenses, sub.licenseCount)}% utilized
                      </p>
                      <p className="text-xs text-error font-variant-numeric">
                        {formatCurrency(calculateWastedSpend(sub.licenseCount, sub.usedLicenses, sub.costPerLicense))} wasted
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="p-6 max-w-2xl mx-auto">
            <div className="mb-6">
              <h1 className="text-lg font-semibold text-text-primary tracking-tight">Settings</h1>
              <p className="text-sm text-text-secondary mt-0.5">Manage your preferences and account</p>
            </div>

            <div className="space-y-4">
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Profile
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-text-secondary mb-1.5 block">Display Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full h-8 px-3 rounded-md border border-border-default bg-transparent text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/20"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                  {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  Appearance
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-primary">Dark Mode</p>
                    <p className="text-xs text-text-secondary">Toggle between dark and light theme</p>
                  </div>
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className={cn(
                      'w-11 h-6 rounded-full transition-colors relative',
                      darkMode ? 'bg-accent' : 'bg-bg-overlay'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform',
                        darkMode ? 'translate-x-5' : 'translate-x-0'
                      )}
                    />
                  </button>
                </div>
              </div>

              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <h3 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <LogOut className="w-4 h-4" />
                  Data
                </h3>
                <button
                  onClick={handleExport}
                  className="w-full h-9 px-3 rounded-md border border-border-default text-sm font-medium text-text-secondary hover:bg-bg-hover hover:border-border-strong transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export Data to Clipboard
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <AddEditModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingId(null)
        }}
        onSubmit={handleSave}
        editingSubscription={editingSubscription}
      />

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        subscriptions={subscriptions}
        onImport={handleImport}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}