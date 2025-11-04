import { Persona, Message, Scenario } from '@/lib/types'

export interface SimulationState {
  persona: Persona
  scenario: Scenario
  messageCount: number
  userMessages: string[]
  hasGreeted: boolean
  hasVerified: boolean
  hasResolved: boolean
  currentPhase: 'greeting' | 'verification' | 'investigation' | 'resolution' | 'closing'
}

export class SimulationEngine {
  private state: SimulationState

  constructor(persona: Persona, scenario: Scenario) {
    this.state = {
      persona,
      scenario,
      messageCount: 0,
      userMessages: [],
      hasGreeted: false,
      hasVerified: false,
      hasResolved: false,
      currentPhase: 'greeting',
    }
  }

  processUserMessage(message: string): string {
    const lowerMessage = message.toLowerCase()
    this.state.userMessages.push(message)
    this.state.messageCount++

    // Determine phase based on conversation flow
    this.updatePhase(lowerMessage)

    // Generate response based on persona traits and current phase
    return this.generateResponse(lowerMessage)
  }

  private updatePhase(message: string): void {
    if (!this.state.hasGreeted && this.state.messageCount > 0) {
      this.state.hasGreeted = true
      this.state.currentPhase = 'verification'
    }

    if (
      this.state.currentPhase === 'verification' &&
      (message.includes('verify') || message.includes('confirm') || message.includes('id'))
    ) {
      this.state.hasVerified = true
      this.state.currentPhase = 'investigation'
    }

    if (
      this.state.currentPhase === 'investigation' &&
      (message.includes('resolve') || message.includes('solution') || message.includes('fix'))
    ) {
      this.state.currentPhase = 'resolution'
    }

    if (this.state.currentPhase === 'resolution') {
      if (message.includes('thank') || message.includes('done') || message.includes('close')) {
        this.state.hasResolved = true
        this.state.currentPhase = 'closing'
      }
    }
  }

  private generateResponse(userMessage: string): string {
    const { persona, scenario, currentPhase } = this.state
    const responses: string[] = []

    // Base responses by phase
    switch (currentPhase) {
      case 'greeting':
        responses.push(...this.getGreetingResponses(persona))
        break
      case 'verification':
        responses.push(...this.getVerificationResponses(persona, scenario))
        break
      case 'investigation':
        responses.push(...this.getInvestigationResponses(persona, scenario))
        break
      case 'resolution':
        responses.push(...this.getResolutionResponses(persona, scenario))
        break
      case 'closing':
        responses.push(...this.getClosingResponses(persona))
        break
    }

    // Context-aware responses
    if (userMessage.includes('hello') || userMessage.includes('hi')) {
      return this.getGreetingResponses(persona)[0]
    }

    if (userMessage.includes('help')) {
      return this.getHelpfulResponse(persona, scenario)
    }

    if (userMessage.includes('sorry') || userMessage.includes('apologize')) {
      return this.getEmpatheticResponse(persona)
    }

    if (userMessage.includes('urgent') || userMessage.includes('asap')) {
      return this.getUrgentResponse(persona)
    }

    // Default response based on persona traits
    return responses[Math.floor(Math.random() * responses.length)] || this.getDefaultResponse(persona)
  }

  private getGreetingResponses(persona: Persona): string[] {
    const base = persona.extraversion > 70
      ? [
          `Hello! I'm ${persona.name}, ${persona.role}. I'm here to help you today!`,
          `Hi there! ${persona.name} here, your ${persona.role}. How can I assist you?`,
        ]
      : [
          `Hello, this is ${persona.name}, ${persona.role}. How may I help you?`,
          `Good day. I'm ${persona.name}, ${persona.role}. What can I do for you?`,
        ]

    if (persona.agreeableness > 80) {
      base.push(`Welcome! I'm ${persona.name}, and I'm so glad to help you today.`)
    }

    return base
  }

  private getVerificationResponses(persona: Persona, scenario: Scenario): string[] {
    return [
      `Thank you. To proceed, could you please provide your ${scenario.call_id} reference number?`,
      `I'd like to verify your account. Can you confirm the Call ID ${scenario.call_id}?`,
      `For security purposes, may I verify the reference number ${scenario.call_id}?`,
    ]
  }

  private getInvestigationResponses(persona: Persona, scenario: Scenario): string[] {
    const responses: string[] = []

    if (persona.conscientiousness > 80) {
      responses.push(
        `I understand you're dealing with ${scenario.subject}. Let me review the details: ${scenario.notes}.`,
        `I see this is regarding ${scenario.service} - specifically ${scenario.subject}. Let me investigate this for you.`,
      )
    } else {
      responses.push(
        `I see you need help with ${scenario.subject}. Can you tell me more about what happened?`,
        `Regarding ${scenario.subject}, what specific issue are you experiencing?`,
      )
    }

    if (persona.empathy > 80 || persona.agreeableness > 80) {
      responses.push(
        `I understand how frustrating ${scenario.subject} can be. Let me look into this for you right away.`,
      )
    }

    return responses
  }

  private getResolutionResponses(persona: Persona, scenario: Scenario): string[] {
    const responses: string[] = []

    if (persona.conscientiousness > 80) {
      responses.push(
        `Based on the information, I can help you with ${scenario.subject}. Here's what I can do: [Solution based on scenario].`,
        `I've reviewed your case. For ${scenario.subject}, I recommend the following solution: [Action plan].`,
      )
    } else {
      responses.push(
        `I think I can help with ${scenario.subject}. Let me propose a solution.`,
        `Here's what we can do to resolve ${scenario.subject}: [Suggested action].`,
      )
    }

    return responses
  }

  private getClosingResponses(persona: Persona): string[] {
    const closings =
      persona.extraversion > 70
        ? [
            `Great! Is there anything else I can help you with today?`,
            `Perfect! I'm glad I could assist. Anything else?`,
          ]
        : [
            `Is there anything else you need assistance with?`,
            `Thank you. Is there anything further I can help with?`,
          ]

    if (persona.agreeableness > 80) {
      closings.push(`It was a pleasure helping you! Feel free to reach out if you need anything else.`)
    }

    return closings
  }

  private getHelpfulResponse(persona: Persona, scenario: Scenario): string {
    if (persona.agreeableness > 80) {
      return `Of course! I'm here to help with ${scenario.subject}. What specific assistance do you need?`
    }
    return `I can help you with ${scenario.subject}. What would you like to know?`
  }

  private getEmpatheticResponse(persona: Persona): string {
    if (persona.agreeableness > 80 && persona.neuroticism < 50) {
      return `No worries at all! I completely understand. Let's work through this together.`
    }
    return `That's okay. Let's continue and I'll help you resolve this.`
  }

  private getUrgentResponse(persona: Persona): string {
    if (persona.conscientiousness > 80) {
      return `I understand this is urgent. Let me prioritize this and get it resolved quickly.`
    }
    return `I'll prioritize this for you. Let me expedite the process.`
  }

  private getDefaultResponse(persona: Persona): string {
    const defaults = [
      `I understand. Can you tell me more about that?`,
      `I see. Let me help you with that.`,
      `Thank you for that information. How can I assist further?`,
    ]

    if (persona.extraversion > 70) {
      defaults.push(`Got it! Let's work on this together.`)
    }

    return defaults[Math.floor(Math.random() * defaults.length)]
  }

  getState(): SimulationState {
    return { ...this.state }
  }

  reset(): void {
    this.state.messageCount = 0
    this.state.userMessages = []
    this.state.hasGreeted = false
    this.state.hasVerified = false
    this.state.hasResolved = false
    this.state.currentPhase = 'greeting'
  }
}

