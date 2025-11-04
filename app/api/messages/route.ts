import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { SimulationEngine } from '@/lib/simulation/engine'
import { FeedbackGenerator } from '@/lib/simulation/feedback-generator'

export async function POST(request: NextRequest) {
  try {
    const { sessionId, content } = await request.json()

    if (!sessionId || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase = createClient()

    // Get session with persona and scenario
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*, persona:personas(*), scenario:scenarios(*)')
      .eq('id', sessionId)
      .single()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    // Save user message
    const { data: userMessage, error: userMessageError } = await supabase
      .from('messages')
      .insert({
        session_id: sessionId,
        sender: 'user',
        content,
      })
      .select()
      .single()

    if (userMessageError) {
      return NextResponse.json({ error: 'Failed to save message' }, { status: 500 })
    }

    // Get all messages for context
    const { data: allMessages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })

    if (messagesError) {
      return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
    }

    // Generate persona response
    const engine = new SimulationEngine(session.persona, session.scenario)

    // Process all user messages to build state
    const userMessages = allMessages
      ?.filter((m) => m.sender === 'user')
      .map((m) => m.content) || []

    userMessages.forEach((msg) => engine.processUserMessage(msg))

    const personaResponse = engine.processUserMessage(content)
    const state = engine.getState()

    // Save persona message
    const { data: personaMessage, error: personaMessageError } = await supabase
      .from('messages')
      .insert({
        session_id: sessionId,
        sender: 'persona',
        content: personaResponse,
      })
      .select()
      .single()

    if (personaMessageError) {
      return NextResponse.json({ error: 'Failed to save persona message' }, { status: 500 })
    }

    // Generate feedback
    const feedback = FeedbackGenerator.generateFeedback(
      state,
      content,
      userMessages.length
    )

    const contextualFeedback =
      FeedbackGenerator.generateContextualFeedback(
        session.scenario,
        session.persona,
        userMessages
      ) || feedback

    let savedFeedback = null
    if (contextualFeedback) {
      const { data, error } = await supabase
        .from('feedback')
        .insert({
          session_id: sessionId,
          type: contextualFeedback.type,
          content: contextualFeedback.content,
        })
        .select()
        .single()

      if (!error) {
        savedFeedback = data
      }
    }

    // Log metrics
    await supabase.from('metrics').insert({
      metric_type: 'message_sent',
      metric_value: 1,
      session_id: sessionId,
    })

    return NextResponse.json({
      userMessage,
      personaMessage,
      feedback: savedFeedback,
      state,
    })
  } catch (error) {
    console.error('Error processing message:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json({ error: 'Missing sessionId' }, { status: 400 })
    }

    const { data: messages, error } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
    }

    return NextResponse.json({ messages })
  } catch (error) {
    console.error('Error fetching messages:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

