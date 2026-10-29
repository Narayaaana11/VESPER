import { SystemContext } from '../types/task'

export type CommunicationChannel = 'email' | 'chat_message'

export type CommunicationTone = 'professional' | 'friendly' | 'concise' | 'informal' | 'formal'

export interface MessageDraftRequest {
  userGoal: string
  context: SystemContext
  channel?: CommunicationChannel
  tone?: CommunicationTone
  recipientHint?: string
  threadContext?: string
  apiKey?: string
  ollamaEndpoint?: string
  ollamaModel?: string
}

export interface MessageDraftResult {
  channel: CommunicationChannel
  tone: CommunicationTone
  recipient?: string
  subject?: string
  body: string
  fullContent: string
  requiresSendingConfirmation: boolean
  isDraftOnly: boolean
  explanation: string
}

export class CommunicationEngine {
  /**
   * Detects communication channel: email vs instant chat message
   */
  public static detectChannel(goal: string, context: SystemContext): CommunicationChannel {
    const text = goal.toLowerCase()
    const app = (context.activeApp || '').toLowerCase()
    const title = (context.windowTitle || '').toLowerCase()

    if (
      text.includes('email') ||
      text.includes('e-mail') ||
      text.includes('mail') ||
      text.includes('recruiter') ||
      app.includes('outlook') ||
      app.includes('thunderbird') ||
      title.includes('gmail') ||
      title.includes('inbox')
    ) {
      return 'email'
    }

    if (
      text.includes('message') ||
      text.includes('reply to this chat') ||
      text.includes('tell him') ||
      text.includes('tell her') ||
      text.includes('tell them') ||
      app.includes('slack') ||
      app.includes('teams') ||
      app.includes('discord') ||
      app.includes('whatsapp')
    ) {
      return 'chat_message'
    }

    return 'chat_message'
  }

  /**
   * Infers tone from user instruction or defaults to professional
   */
  public static inferTone(goal: string): CommunicationTone {
    const text = goal.toLowerCase()
    if (text.includes('casual') || text.includes('informal') || text.includes('friendly')) return 'friendly'
    if (text.includes('concise') || text.includes('brief') || text.includes('short')) return 'concise'
    if (text.includes('formal') || text.includes('executive')) return 'formal'
    return 'professional'
  }

  /**
   * Primary drafting orchestrator
   * Strict Rule: Drafting and sending MUST remain separate operations.
   */
  public static async draft(req: MessageDraftRequest): Promise<MessageDraftResult> {
    const channel = req.channel || this.detectChannel(req.userGoal, req.context)
    const tone = req.tone || this.inferTone(req.userGoal)

    if (channel === 'email') {
      return this.draftEmail(req, tone)
    } else {
      return this.draftChatMessage(req, tone)
    }
  }

  /**
   * Composes context-aware chat messages (Slack, Teams, WhatsApp, Discord)
   */
  private static draftChatMessage(req: MessageDraftRequest, tone: CommunicationTone): MessageDraftResult {
    const goal = req.userGoal.trim()
    const lower = goal.toLowerCase()

    let body = ''
    let recipient = req.recipientHint

    // Extract core intended message from "reply to this message saying..."
    const sayingMatch = goal.match(/(?:saying|tell\s+(?:them|him|her)\s+that|that)\s+([\s\S]+)/i)
    const rawIntent = sayingMatch ? sayingMatch[1].trim() : goal.replace(/^(?:reply to this message|reply saying|send a message)\s*/i, '').trim()

    // Clean up intent
    let cleanIntent = rawIntent
      .replace(/^i'll\s+/i, "I'll ")
      .replace(/^i\s+will\s+/i, "I will ")
      .replace(/[.,;!?]+$/, '')

    if (lower.includes('finish the work tomorrow') || lower.includes("finish work tomorrow") || lower.includes('complete tomorrow')) {
      if (tone === 'concise') {
        body = "I'll finish the work tomorrow."
      } else if (tone === 'friendly') {
        body = "Hey! Just letting you know I'm wrapping things up and will finish the work tomorrow."
      } else {
        body = "Hi, I will finalize and finish the work tomorrow."
      }
    } else if (lower.includes('running late') || lower.includes('late for')) {
      if (tone === 'friendly') {
        body = "Running a few minutes behind schedule, see you shortly!"
      } else {
        body = "Please accept my apologies, I am running slightly behind schedule and will join shortly."
      }
    } else {
      if (tone === 'concise') {
        body = cleanIntent + '.'
      } else if (tone === 'friendly') {
        body = `Hi! ${cleanIntent}.`
      } else {
        body = `Hello, ${cleanIntent}.`
      }
    }

    return {
      channel: 'chat_message',
      tone,
      recipient,
      body,
      fullContent: body,
      requiresSendingConfirmation: false,
      isDraftOnly: true,
      explanation: `Drafted ${tone} chat response. Drafting is separate from sending; review before pressing send.`
    }
  }

  /**
   * Composes intelligent executive and professional emails
   */
  private static draftEmail(req: MessageDraftRequest, tone: CommunicationTone): MessageDraftResult {
    const goal = req.userGoal.trim()
    const lower = goal.toLowerCase()

    let subject = 'Update regarding scheduling'
    let body = ''
    let recipient: string | undefined = req.recipientHint

    // Scenario 1: Reschedule interview with recruiter
    if (lower.includes('reschedule') && (lower.includes('interview') || lower.includes('recruiter'))) {
      subject = 'Request to Reschedule Interview - [Your Name]'
      recipient = req.recipientHint || 'Recruiter / Hiring Team'
      body = `Dear [Recruiter / Hiring Team],

Thank you very much for the opportunity to interview for the role.

Due to an unavoidable scheduling conflict, I am writing to respectfully ask if it might be possible to reschedule our upcoming interview. I remain very enthusiastic about the position and the opportunity to speak with the team.

I am available at the following alternative times:
- [Day, Date] between [Time Range]
- [Day, Date] between [Time Range]

Please let me know if any of these options work for your schedule, or if another time would be more convenient. I apologize for any inconvenience this may cause and appreciate your flexibility.

Sincerely,
[Your Name]
[Your Phone Number]`
    }
    // Scenario 2: Proposal response
    else if (lower.includes('proposal') || lower.includes('agreeing to')) {
      subject = 'Re: Proposal Agreement & Next Steps'
      body = `Dear [Team / Partner Name],

Thank you for sending over the detailed proposal.

I have reviewed the terms and scope and am pleased to confirm our agreement with the proposal as outlined. We look forward to proceeding with the implementation.

Please let me know when you would like to schedule a brief kickoff to align on milestones and next steps.

Best regards,
[Your Name]`
    }
    // Scenario 3: General follow up or request
    else {
      const cleanSubject = goal.replace(/^(?:write|draft|send)\s+(?:an?\s+)?(?:professional\s+)?email\s+(?:to\s+[^\s]+\s+)?(?:asking|about|for)?\s*/i, '').trim()
      subject = cleanSubject ? `Inquiry regarding ${cleanSubject.slice(0, 40)}` : 'Follow Up & Update'
      body = `Dear [Recipient Name],

I hope this message finds you well.

I am writing regarding ${cleanSubject || 'our recent discussion'}.

Please let me know your thoughts or availability at your earliest convenience.

Best regards,
[Your Name]`
    }

    const fullContent = `Subject: ${subject}\n\n${body}`

    return {
      channel: 'email',
      tone,
      recipient,
      subject,
      body,
      fullContent,
      requiresSendingConfirmation: false,
      isDraftOnly: true,
      explanation: `Composed email draft with subject and body. Drafting and sending remain separate operations; review before sending.`
    }
  }
}
