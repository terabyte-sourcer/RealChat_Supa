import { Message, Persona, Scenario } from '@/lib/types'

export interface AssessmentResult {
  greeting_score: number
  verification_score: number
  clarity_score: number
  empathy_score: number
  probing_score: number
  resolution_score: number
  time_to_resolve: number
  total_score: number
  feedback: string
  achievements: string[]
}

export class AssessmentEngine {
  static assess(
    messages: Message[],
    persona: Persona,
    scenario: Scenario,
    startTime: Date,
    endTime: Date
  ): AssessmentResult {
    const userMessages = messages.filter((m) => m.sender === 'user').map((m) => m.content.toLowerCase())
    const userMessageText = userMessages.join(' ')

    const timeToResolve = Math.floor((endTime.getTime() - startTime.getTime()) / 1000)

    // Scoring criteria
    const greeting_score = this.scoreGreeting(userMessages)
    const verification_score = this.scoreVerification(userMessages, scenario)
    const clarity_score = this.scoreClarity(userMessages)
    const empathy_score = this.scoreEmpathy(userMessages, persona)
    const probing_score = this.scoreProbing(userMessages)
    const resolution_score = this.scoreResolution(userMessages, scenario)

    const total_score =
      greeting_score + verification_score + clarity_score + empathy_score + probing_score + resolution_score

    const feedback = this.generateFeedback({
      greeting_score,
      verification_score,
      clarity_score,
      empathy_score,
      probing_score,
      resolution_score,
      time_to_resolve: timeToResolve,
    })

    const achievements = this.calculateAchievements({
      greeting_score,
      verification_score,
      clarity_score,
      empathy_score,
      probing_score,
      resolution_score,
      time_to_resolve: timeToResolve,
      total_score,
      message_count: messages.length,
    })

    return {
      greeting_score,
      verification_score,
      clarity_score,
      empathy_score,
      probing_score,
      resolution_score,
      time_to_resolve: timeToResolve,
      total_score,
      feedback,
      achievements,
    }
  }

  private static scoreGreeting(messages: string[]): number {
    if (messages.length === 0) return 0

    const firstMessage = messages[0]
    const greetingKeywords = ['hello', 'hi', 'good morning', 'good afternoon', 'good evening', 'hey']

    if (greetingKeywords.some((keyword) => firstMessage.includes(keyword))) {
      return firstMessage.length > 10 ? 10 : 8
    }

    return 5
  }

  private static scoreVerification(messages: string[], scenario: Scenario): number {
    const hasVerification = messages.some((msg) => {
      return (
        msg.includes(scenario.call_id) ||
        msg.includes('verify') ||
        msg.includes('confirm') ||
        msg.includes('reference') ||
        msg.includes('id')
      )
    })

    if (hasVerification) {
      return messages.some((msg) => msg.includes(scenario.call_id)) ? 10 : 8
    }

    return 3
  }

  private static scoreClarity(messages: string[]): number {
    if (messages.length === 0) return 0

    const avgLength = messages.reduce((sum, msg) => sum + msg.length, 0) / messages.length
    const hasQuestions = messages.some((msg) => msg.includes('?'))

    let score = 5

    if (avgLength > 20 && avgLength < 200) {
      score += 3
    }

    if (hasQuestions) {
      score += 2
    }

    return Math.min(10, score)
  }

  private static scoreEmpathy(messages: string[], persona: Persona): number {
    const empathyKeywords = [
      'understand',
      'sorry',
      'apologize',
      'frustrating',
      'difficult',
      'appreciate',
      'thank you',
      'help',
      'support',
    ]

    const empathyCount = messages.filter((msg) =>
      empathyKeywords.some((keyword) => msg.includes(keyword))
    ).length

    let score = Math.min(10, empathyCount * 2)

    // Bonus for high-agreeableness personas
    if (persona.agreeableness > 80 && empathyCount > 2) {
      score = Math.min(10, score + 2)
    }

    return score
  }

  private static scoreProbing(messages: string[]): number {
    const questionCount = messages.filter((msg) => msg.includes('?')).length
    const probingKeywords = ['what', 'how', 'why', 'when', 'where', 'can you', 'could you', 'tell me']

    const probingCount = messages.filter((msg) =>
      probingKeywords.some((keyword) => msg.includes(keyword))
    ).length

    let score = Math.min(10, (questionCount + probingCount) * 1.5)

    return score
  }

  private static scoreResolution(messages: string[], scenario: Scenario): number {
    const resolutionKeywords = [
      'resolve',
      'solution',
      'fix',
      'help',
      'assist',
      'done',
      'complete',
      'finished',
      'thank',
      'appreciate',
    ]

    const hasResolution = messages.some((msg) =>
      resolutionKeywords.some((keyword) => msg.includes(keyword))
    )

    if (!hasResolution) return 3

    const resolutionCount = messages.filter((msg) =>
      resolutionKeywords.some((keyword) => msg.includes(keyword))
    ).length

    return Math.min(10, 5 + resolutionCount)
  }

  private static generateFeedback(scores: {
    greeting_score: number
    verification_score: number
    clarity_score: number
    empathy_score: number
    probing_score: number
    resolution_score: number
    time_to_resolve: number
  }): string {
    const feedbacks: string[] = []

    if (scores.greeting_score >= 8) {
      feedbacks.push('Excellent greeting that established rapport.')
    } else {
      feedbacks.push('Consider starting with a warm greeting next time.')
    }

    if (scores.verification_score >= 8) {
      feedbacks.push('Good verification process.')
    } else {
      feedbacks.push('Remember to verify customer identity before proceeding.')
    }

    if (scores.clarity_score >= 8) {
      feedbacks.push('Communication was clear and concise.')
    } else {
      feedbacks.push('Work on being more clear and structured in your communication.')
    }

    if (scores.empathy_score >= 8) {
      feedbacks.push('Great display of empathy and understanding.')
    } else {
      feedbacks.push('Show more empathy to build better customer relationships.')
    }

    if (scores.probing_score >= 8) {
      feedbacks.push('Effective questioning helped gather information.')
    } else {
      feedbacks.push('Ask more probing questions to understand the full situation.')
    }

    if (scores.resolution_score >= 8) {
      feedbacks.push('Successfully reached a resolution.')
    } else {
      feedbacks.push('Focus on clear resolution steps and confirmation.')
    }

    if (scores.time_to_resolve < 300) {
      feedbacks.push('Quick resolution time!')
    } else if (scores.time_to_resolve > 600) {
      feedbacks.push('Consider working on efficiency to reduce resolution time.')
    }

    return feedbacks.join(' ')
  }

  private static calculateAchievements(scores: {
    greeting_score: number
    verification_score: number
    clarity_score: number
    empathy_score: number
    probing_score: number
    resolution_score: number
    time_to_resolve: number
    total_score: number
    message_count: number
  }): string[] {
    const achievements: string[] = []

    if (scores.greeting_score === 10) {
      achievements.push('🌟 Perfect Greeting')
    }

    if (scores.verification_score === 10) {
      achievements.push('🔒 Security Master')
    }

    if (scores.total_score >= 55) {
      achievements.push('⭐ Excellent Performance')
    } else if (scores.total_score >= 45) {
      achievements.push('👍 Good Job')
    }

    if (scores.time_to_resolve < 180) {
      achievements.push('⚡ Speed Demon')
    }

    if (scores.empathy_score === 10) {
      achievements.push('❤️ Empathy Champion')
    }

    if (scores.message_count <= 10 && scores.total_score >= 45) {
      achievements.push('🎯 Efficient Communicator')
    }

    return achievements
  }
}

