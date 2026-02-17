'use client'

export function SkeletonCard() {
  return (
    <div className="bg-bg-raised border border-border-default rounded-lg p-4 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-bg-overlay rounded" />
          <div className="h-3 w-24 bg-bg-overlay rounded" />
        </div>
        <div className="flex gap-1">
          <div className="w-7 h-7 bg-bg-overlay rounded" />
          <div className="w-7 h-7 bg-bg-overlay rounded" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 bg-bg-overlay rounded" />
            <div className="h-3 w-16 bg-bg-overlay rounded" />
          </div>
        ))}
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between">
          <div className="h-3 w-16 bg-bg-overlay rounded" />
          <div className="h-3 w-8 bg-bg-overlay rounded" />
        </div>
        <div className="h-1.5 bg-bg-overlay rounded-full" />
      </div>
      <div className="mt-3 pt-3 border-t border-border-default flex items-center justify-between">
        <div className="h-3 w-20 bg-bg-overlay rounded" />
        <div className="h-5 w-16 bg-bg-overlay rounded" />
      </div>
    </div>
  )
}