import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()

    // Get random persona
    const { data: personas, error: personaError } = await supabase
      .from('personas')
      .select('*')
      .limit(100)

    if (personaError || !personas || personas.length === 0) {
      return NextResponse.json({ error: 'Failed to fetch personas' }, { status: 500 })
    }

    const randomPersona = personas[Math.floor(Math.random() * personas.length)]

    // Get random scenario
    const { data: scenarios, error: scenarioError } = await supabase
      .from('scenarios')
      .select('*')
      .limit(100)

    if (scenarioError || !scenarios || scenarios.length === 0) {
      return NextResponse.json({ error: 'Failed to fetch scenarios' }, { status: 500 })
    }

    const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)]

    // Create session
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .insert({
        persona_id: randomPersona.id,
        scenario_id: randomScenario.id,
        status: 'active',
      })
      .select()
      .single()

    if (sessionError) {
      return NextResponse.json({ error: 'Failed to create session' }, { status: 500 })
    }

    // Log metric
    await supabase.from('metrics').insert({
      metric_type: 'session_started',
      metric_value: 1,
      session_id: session.id,
    })

    return NextResponse.json({
      session: {
        ...session,
        persona: randomPersona,
        scenario: randomScenario,
      },
    })
  } catch (error) {
    console.error('Error creating session:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('id')

    if (sessionId) {
      const { data: session, error } = await supabase
        .from('sessions')
        .select('*, persona:personas(*), scenario:scenarios(*)')
        .eq('id', sessionId)
        .single()

      if (error) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 })
      }

      return NextResponse.json({ session })
    }

    // Get all active sessions
    const { data: sessions, error } = await supabase
      .from('sessions')
      .select('*, persona:personas(*), scenario:scenarios(*)')
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 })
    }

    return NextResponse.json({ sessions })
  } catch (error) {
    console.error('Error fetching sessions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

