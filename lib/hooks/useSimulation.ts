import { useState, useCallback } from 'react'
import { Session, Message, Feedback } from '@/lib/types'

interface UseSimulationReturn {
  session: Session | null
  messages: Message[]
  feedback: Feedback[]
  isLoading: boolean
  error: string | null
  startNewSimulation: () => Promise<void>
  completeSimulation: () => Promise<void>
  sendMessage: (content: string) => Promise<void>
  setError: (error: string | null) => void
}

export function useSimulation(): UseSimulationReturn {
  const [session, setSession] = useState<Session | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [feedback, setFeedback] = useState<Feedback[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startNewSimulation = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to start simulation')
      }

      const data = await response.json()
      setSession(data.session)
      setMessages([])
      setFeedback([])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const completeSimulation = useCallback(async () => {
    if (!session) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/sessions/${session.id}/complete`, {
        method: 'POST',
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to complete simulation')
      }

      const data = await response.json()
      setSession({ ...session, status: 'completed' })
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [session])

  const sendMessage = useCallback(async (content: string) => {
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
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to send message')
      }

      const data = await response.json()

      setMessages((prev) => [...prev, data.userMessage, data.personaMessage])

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
      throw err
    }
  }, [session])

  return {
    session,
    messages,
    feedback,
    isLoading,
    error,
    startNewSimulation,
    completeSimulation,
    sendMessage,
    setError,
  }
}

