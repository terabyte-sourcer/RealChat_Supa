'use client'

import { FiPlay, FiX, FiBarChart2 } from 'react-icons/fi'
import { Session } from '@/lib/types'

interface SimulationControlProps {
  session: Session | null
  onStartNew: () => void
  onComplete: () => void
  isLoading: boolean
  onToggleObservability: () => void
}

export default function SimulationControl({
  session,
  onStartNew,
  onComplete,
  isLoading,
  onToggleObservability,
}: SimulationControlProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            Simulation Control
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {session
              ? `Status: ${session.status === 'active' ? 'Active' : 'Completed'}`
              : 'No active simulation'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onToggleObservability}
            aria-label="Toggle observability dashboard"
            className="min-w-[44px] min-h-[44px] px-3 sm:px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 active:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors touch-manipulation text-sm sm:text-base"
          >
            <FiBarChart2 size={18} />
            <span className="hidden sm:inline">Metrics</span>
          </button>
          {session && session.status === 'active' && (
            <button
              onClick={onComplete}
              disabled={isLoading}
              aria-label="Complete simulation"
              className="min-w-[44px] min-h-[44px] px-3 sm:px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 active:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors touch-manipulation text-sm sm:text-base"
            >
              <FiX size={18} />
              <span className="hidden sm:inline">Complete</span>
            </button>
          )}
          <button
            onClick={onStartNew}
            disabled={isLoading}
            aria-label={session ? 'Start new simulation' : 'Start simulation'}
            className="min-w-[44px] min-h-[44px] px-3 sm:px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 active:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors touch-manipulation text-sm sm:text-base"
          >
            <FiPlay size={18} />
            <span className="hidden sm:inline">
              {session ? 'New' : 'Start'}
            </span>
            <span className="hidden md:inline sm:ml-1">
              {session ? 'Simulation' : 'Simulation'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

