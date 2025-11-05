'use client'

import { FiCheckCircle, FiXCircle, FiAward, FiClock } from 'react-icons/fi'

interface Assessment {
  greeting_score: number
  verification_score: number
  clarity_score: number
  empathy_score: number
  probing_score: number
  resolution_score: number
  time_to_resolve: number
  total_score: number
  feedback: string
  achievements?: string[]
}

interface AssessmentPanelProps {
  assessment: Assessment
}

const scoreLabels = {
  greeting_score: 'Greeting',
  verification_score: 'Verification',
  clarity_score: 'Clarity',
  empathy_score: 'Empathy',
  probing_score: 'Probing',
  resolution_score: 'Resolution',
}

export default function AssessmentPanel({ assessment }: AssessmentPanelProps) {
  const scoreEntries = Object.entries(scoreLabels).map(([key, label]) => ({
    key,
    label,
    score: assessment[key as keyof Assessment] as number,
  }))

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 dark:text-green-400'
    if (score >= 6) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const getScoreIcon = (score: number) => {
    if (score >= 8) return <FiCheckCircle className="text-green-600 dark:text-green-400" />
    return <FiXCircle className="text-red-600 dark:text-red-400" />
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Simulation Assessment
        </h2>
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <FiClock />
            <span>Time to resolve: {formatTime(assessment.time_to_resolve)}</span>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="text-center mb-4">
          <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-1">
            {assessment.total_score}/60
          </div>
          <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Total Score</div>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {scoreEntries.map(({ key, label, score }) => (
          <div key={key} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {getScoreIcon(score)}
                <span className="font-medium text-gray-900 dark:text-white">{label}</span>
              </div>
              <span className={`font-bold ${getScoreColor(score)}`}>
                {score}/10
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  score >= 8
                    ? 'bg-green-500'
                    : score >= 6
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}
                style={{ width: `${(score / 10) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {assessment.feedback && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Feedback
          </h3>
          <p className="text-gray-700 dark:text-gray-300">{assessment.feedback}</p>
        </div>
      )}

      {assessment.achievements && assessment.achievements.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <FiAward className="text-yellow-500" />
            Achievements
          </h3>
          <div className="flex flex-wrap gap-2">
            {assessment.achievements.map((achievement, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 rounded-full text-sm font-medium"
              >
                {achievement}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

