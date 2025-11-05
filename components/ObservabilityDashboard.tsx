'use client'

import { useState, useEffect } from 'react'
import { FiActivity, FiUsers, FiMessageSquare, FiAlertCircle, FiRefreshCw, FiTrendingUp, FiClock } from 'react-icons/fi'

interface Metrics {
  active_sessions: number
  peak_sessions: number
  total_messages: number
  error_count: number
  reconnect_count: number
  avg_response_time: number
  p50_response_time: number
  p95_response_time: number
}

export default function ObservabilityDashboard() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/metrics')
      if (response.ok) {
        const data = await response.json()
        setMetrics(data)
        setLastUpdated(new Date())
      }
    } catch (error) {
      console.error('Error fetching metrics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMetrics()
    const interval = setInterval(fetchMetrics, 5000) // Refresh every 5 seconds
    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
        <p className="text-gray-500 dark:text-gray-400">Loading metrics...</p>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
        <p className="text-red-500">Failed to load metrics</p>
      </div>
    )
  }

  const getHealthStatus = () => {
    if (metrics.error_count > 10) return { status: 'Unhealthy', color: 'red' }
    if (metrics.error_count > 5) return { status: 'Degraded', color: 'yellow' }
    return { status: 'Healthy', color: 'green' }
  }

  const health = getHealthStatus()

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Observability Dashboard
        </h3>
        <button
          onClick={fetchMetrics}
          aria-label="Refresh metrics"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors touch-manipulation"
        >
          <FiRefreshCw size={18} />
        </button>
      </div>

      <div className="mb-4 text-xs text-gray-500 dark:text-gray-400">
        Last updated: {lastUpdated.toLocaleTimeString()}
      </div>

      {/* Health Status */}
      <div className="mb-6 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            System Health
          </span>
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              health.color === 'green'
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                : health.color === 'yellow'
                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
            }`}
          >
            {health.status}
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-4">
        <MetricCard
          icon={FiActivity}
          label="Active Sessions"
          value={metrics.active_sessions.toString()}
          color="blue"
        />
        <MetricCard
          icon={FiTrendingUp}
          label="Peak Sessions"
          value={metrics.peak_sessions.toString()}
          color="purple"
        />
        <MetricCard
          icon={FiMessageSquare}
          label="Total Messages"
          value={metrics.total_messages.toString()}
          color="green"
        />
        <MetricCard
          icon={FiAlertCircle}
          label="Errors"
          value={metrics.error_count.toString()}
          color="red"
        />
      </div>

      {/* Response Times */}
      <div className="space-y-3 mb-4">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <FiClock size={16} />
          Response Times (ms)
        </h4>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Average</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {metrics.avg_response_time}ms
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">P50</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {metrics.p50_response_time}ms
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">P95</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {metrics.p95_response_time}ms
            </span>
          </div>
        </div>
      </div>

      {/* Reconnects */}
      <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
            <FiRefreshCw size={14} />
            Reconnects
          </span>
          <span className="font-medium text-gray-900 dark:text-white">
            {metrics.reconnect_count}
          </span>
        </div>
      </div>
    </div>
  )
}

function MetricCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string
  color: string
}) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    green: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  }

  return (
    <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${colorClasses[color as keyof typeof colorClasses]}`}>
        <Icon size={16} />
      </div>
      <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">{label}</div>
      <div className="text-lg font-bold text-gray-900 dark:text-white">{value}</div>
    </div>
  )
}

