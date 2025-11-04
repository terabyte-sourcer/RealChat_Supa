export interface Persona {
  id: string
  name: string
  role: string
  tone: string
  openness: number
  conscientiousness: number
  extraversion: number
  agreeableness: number
  neuroticism: number
  created_at: string
}

export interface Scenario {
  id: string
  call_id: string
  service: string
  subject: string
  notes: string
  created_at: string
}

export interface Session {
  id: string
  persona_id: string
  scenario_id: string
  user_id?: string
  status: 'active' | 'completed' | 'cancelled'
  started_at: string
  completed_at?: string
  created_at: string
  persona?: Persona
  scenario?: Scenario
}

export interface Message {
  id: string
  session_id: string
  sender: 'user' | 'persona'
  content: string
  created_at: string
}

export interface Assessment {
  id: string
  session_id: string
  greeting_score: number
  verification_score: number
  clarity_score: number
  empathy_score: number
  probing_score: number
  resolution_score: number
  time_to_resolve: number
  total_score: number
  feedback: string
  created_at: string
}

export interface Feedback {
  id: string
  session_id: string
  type: 'hint' | 'tip' | 'reminder' | 'compliance'
  content: string
  created_at: string
}

export interface Metrics {
  active_sessions: number
  peak_sessions: number
  total_messages: number
  error_count: number
  reconnect_count: number
  avg_response_time: number
  p50_response_time: number
  p95_response_time: number
}

