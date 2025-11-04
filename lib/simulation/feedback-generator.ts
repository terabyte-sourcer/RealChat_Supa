import { SimulationState } from './engine'
import { Persona, Scenario } from '@/lib/types'

export interface FeedbackHint {
  type: 'hint' | 'tip' | 'reminder' | 'compliance'
  content: string
}

export class FeedbackGenerator {
  static generateFeedback(
    state: SimulationState,
    lastUserMessage: string,
    messageCount: number
  ): FeedbackHint | null {
    const { persona, scenario, currentPhase, hasGreeted, hasVerified, hasResolved } = state

    // Phase-based feedback
    if (!hasGreeted && messageCount === 1) {
      return {
        type: 'hint',
        content: '💡 Tip: Start with a friendly greeting to establish rapport',
      }
    }

    if (currentPhase === 'verification' && !hasVerified && messageCount > 2) {
      return {
        type: 'reminder',
        content: '⚠️ Reminder: Verify the customer identity before proceeding',
      }
    }

    if (currentPhase === 'investigation' && messageCount > 5 && !hasResolved) {
      return {
        type: 'tip',
        content: '💡 Tip: Ask open-ended questions to better understand the issue',
      }
    }

    // Empathy feedback
    if (persona.agreeableness > 60 && !lastUserMessage.includes('sorry') && !lastUserMessage.includes('understand')) {
      return {
        type: 'hint',
        content: '💡 Hint: Show empathy - acknowledge the customer\'s concern',
      }
    }

    // Compliance feedback
    if (currentPhase === 'resolution' && !hasResolved && messageCount > 8) {
      return {
        type: 'compliance',
        content: '📋 Compliance: Ensure you document the resolution steps',
      }
    }

    // Clarity feedback
    if (lastUserMessage.length > 200) {
      return {
        type: 'tip',
        content: '💡 Tip: Keep messages concise and clear for better communication',
      }
    }

    // Probing feedback
    if (currentPhase === 'investigation' && messageCount > 3 && lastUserMessage.length < 20) {
      return {
        type: 'hint',
        content: '💡 Hint: Ask follow-up questions to gather more details',
      }
    }

    // Resolution feedback
    if (currentPhase === 'resolution' && !hasResolved && messageCount > 6) {
      return {
        type: 'reminder',
        content: '⚠️ Reminder: Confirm the customer understands the solution',
      }
    }

    return null
  }

  static generateContextualFeedback(
    scenario: Scenario,
    persona: Persona,
    messageHistory: string[]
  ): FeedbackHint | null {
    const lastMessage = messageHistory[messageHistory.length - 1] || ''
    const lowerMessage = lastMessage.toLowerCase()

    // Service-specific feedback
    if (scenario.service === 'Billing' && !lowerMessage.includes('refund') && !lowerMessage.includes('payment')) {
      return {
        type: 'tip',
        content: '💡 Tip: For billing inquiries, confirm transaction details before proceeding',
      }
    }

    if (scenario.service === 'Technical Support' && !lowerMessage.includes('error') && !lowerMessage.includes('issue')) {
      return {
        type: 'hint',
        content: '💡 Hint: Gather technical details like error messages and steps to reproduce',
      }
    }

    // Persona-specific feedback
    if (persona.role.includes('Compliance') && !lowerMessage.includes('document') && !lowerMessage.includes('record')) {
      return {
        type: 'compliance',
        content: '📋 Compliance: Ensure all interactions are properly documented',
      }
    }

    return null
  }
}

