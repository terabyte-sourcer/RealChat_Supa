'use client'

import { FiEye, FiEyeOff, FiAlertCircle, FiInfo, FiShield, FiZap } from 'react-icons/fi'
import { Feedback as FeedbackType } from '@/lib/types'
import { format } from 'date-fns'

interface LiveFeedbackProps {
  feedback: FeedbackType[]
  showFeedback: boolean
  onToggleFeedback: () => void
}

const feedbackIcons = {
  hint: FiZap,
  tip: FiInfo,
  reminder: FiAlertCircle,
  compliance: FiShield,
}

const feedbackColors = {
  hint: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
  tip: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
  reminder: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-800 dark:text-orange-200',
  compliance: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200',
}

export default function LiveFeedback({
  feedback,
  showFeedback,
  onToggleFeedback,
}: LiveFeedbackProps) {
  if (feedback.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Live Feedback
          </h3>
          <button
            onClick={onToggleFeedback}
            aria-label={showFeedback ? 'Hide feedback' : 'Show feedback'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors touch-manipulation"
          >
            {showFeedback ? <FiEyeOff size={20} /> : <FiEye size={20} />}
          </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Feedback will appear here as you chat
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Live Feedback
        </h3>
          <button
            onClick={onToggleFeedback}
            aria-label={showFeedback ? 'Hide feedback' : 'Show feedback'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors touch-manipulation"
          >
            {showFeedback ? <FiEyeOff size={20} /> : <FiEye size={20} />}
          </button>
      </div>

      {showFeedback && (
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {feedback.map((item) => {
            const Icon = feedbackIcons[item.type]
            const colorClass = feedbackColors[item.type]

            return (
              <div
                key={item.id}
                className={`border rounded-lg p-3 ${colorClass} transition-all animate-in slide-in-from-bottom-2`}
              >
                <div className="flex items-start gap-2">
                  <Icon className="flex-shrink-0 mt-0.5" size={18} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.content}</p>
                    <p className="text-xs mt-1 opacity-75">
                      {format(new Date(item.created_at), 'HH:mm:ss')}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {!showFeedback && (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
          Feedback hidden. Click the eye icon to show.
        </p>
      )}
    </div>
  )
}

