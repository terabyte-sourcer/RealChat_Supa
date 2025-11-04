import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = createClient()
    const { id } = await params
    const sessionId = id

    // Update session status
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', sessionId)
      .select('*, persona:personas(*), scenario:scenarios(*)')
      .single()

    if (sessionError) {
      return NextResponse.json({ error: 'Failed to complete session' }, { status: 500 })
    }

    // Get messages for assessment
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })

    if (messagesError) {
      return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
    }

    // Calculate assessment
    const startTime = new Date(session.started_at)
    const endTime = new Date(session.completed_at || new Date())

    // Import assessment engine
    const { AssessmentEngine } = await import('@/lib/assessment/assessor')
    const assessment = AssessmentEngine.assess(
      messages || [],
      session.persona,
      session.scenario,
      startTime,
      endTime
    )

    // Save assessment
    const { data: savedAssessment, error: assessmentError } = await supabase
      .from('assessments')
      .insert({
        session_id: sessionId,
        ...assessment,
      })
      .select()
      .single()

    if (assessmentError) {
      console.error('Assessment save error:', assessmentError)
    }

    // Log metric
    await supabase.from('metrics').insert({
      metric_type: 'session_completed',
      metric_value: 1,
      session_id: sessionId,
    })

    return NextResponse.json({
      session,
      assessment: savedAssessment || assessment,
      achievements: assessment.achievements,
    })
  } catch (error) {
    console.error('Error completing session:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

