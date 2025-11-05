'use client'

import { useState, useEffect } from 'react'
import ChatInterface from '@/components/ChatInterface'
import SimulationControl from '@/components/SimulationControl'
import LiveFeedback from '@/components/LiveFeedback'
import AssessmentPanel from '@/components/AssessmentPanel'
import ObservabilityDashboard from '@/components/ObservabilityDashboard'
import { Session, Message, Feedback as FeedbackType } from '@/lib/types'
import { createClient } from '@/lib/supabase/client'

export default function Home() {
  const [session, setSession] = useState<Session | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [feedback, setFeedback] = useState<FeedbackType[]>([])
  const [showFeedback, setShowFeedback] = useState(true)
  const [showObservability, setShowObservability] = useState(false)
  const [assessment, setAssessment] = useState<{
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
  } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startNewSimulation = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Failed to start simulation')
      }

      const data = await response.json()
      setSession(data.session)
      setMessages([])
      setFeedback([])
      setAssessment(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const completeSimulation = async () => {
    if (!session) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/sessions/${session.id}/complete`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Failed to complete simulation')
      }

      const data = await response.json()
      setAssessment(data.assessment)
      setSession({ ...session, status: 'completed' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async (content: string) => {
    if (!session || !content.trim()) return

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: session.id,
          content,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      const data = await response.json()

      // Messages will be updated automatically via Realtime subscription
      // No need to manually update messages state

      // Update feedback
      if (data.feedback) {
        setFeedback((prev) => [data.feedback, ...prev])
      }

      // Fetch updated feedback list
      const feedbackResponse = await fetch(`/api/feedback?sessionId=${session.id}`)
      if (feedbackResponse.ok) {
        const feedbackData = await feedbackResponse.json()
        setFeedback(feedbackData.feedback || [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  // Set up Supabase Realtime subscription for messages
  useEffect(() => {
    if (!session) {
      setMessages([])
      return
    }

    // Initial load of messages
    const loadMessages = async () => {
      try {
        const response = await fetch(`/api/messages?sessionId=${session.id}`)
        if (response.ok) {
          const data = await response.json()
          setMessages(data.messages || [])
        }

        const feedbackResponse = await fetch(`/api/feedback?sessionId=${session.id}`)
        if (feedbackResponse.ok) {
          const feedbackData = await feedbackResponse.json()
          setFeedback(feedbackData.feedback || [])
        }
      } catch (err) {
        console.error('Error loading messages:', err)
      }
    }

    loadMessages()

    // Set up Realtime subscription
    const supabase = createClient()

    const channel = supabase
      .channel(`messages:${session.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `session_id=eq.${session.id}`,
        },
        (payload: { new: Message }) => {
          setMessages((prev) => {
            // Check if message already exists to avoid duplicates
            const exists = prev.some((m) => m.id === payload.new.id)
            if (exists) return prev
            // Sort by created_at to maintain order
            return [...prev, payload.new].sort((a, b) => 
              new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            )
          })
        }
      )
      .subscribe()

    // Cleanup subscription on unmount or session change
    return () => {
      supabase.removeChannel(channel)
    }
  }, [session])

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Training Simulation Platform
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
            Practice conversations with AI personas in a simulated environment
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Main Chat Area */}
          <div className="lg:col-span-2 space-y-3 md:space-y-4">
            <SimulationControl
              session={session}
              onStartNew={startNewSimulation}
              onComplete={completeSimulation}
              isLoading={isLoading}
              onToggleObservability={() => setShowObservability(!showObservability)}
            />

            {session && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
                <div className="mb-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Scenario Information
                    </h2>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Call ID: {session.scenario?.call_id}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Service:</span>
                      <span className="ml-2 font-medium text-gray-900 dark:text-white">
                        {session.scenario?.service}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Subject:</span>
                      <span className="ml-2 font-medium text-gray-900 dark:text-white">
                        {session.scenario?.subject}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Notes:</span>
                    <p className="mt-1 text-gray-700 dark:text-gray-300">
                      {session.scenario?.notes}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Persona:</span>
                      <span className="ml-2 font-medium text-gray-900 dark:text-white">
                        {session.persona?.name} ({session.persona?.role})
                      </span>
                      <span className="ml-2 text-gray-500 dark:text-gray-400">
                        - {session.persona?.tone}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <ChatInterface
              session={session}
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
            />

            {assessment && (
              <AssessmentPanel assessment={assessment} />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {session && (
              <LiveFeedback
                feedback={feedback}
                showFeedback={showFeedback}
                onToggleFeedback={() => setShowFeedback(!showFeedback)}
              />
            )}

            {showObservability && (
              <ObservabilityDashboard />
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

