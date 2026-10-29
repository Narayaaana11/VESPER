import { describe, it, expect } from 'vitest'
import { CommunicationEngine } from '../../src/renderer/src/core/communication-engine'
import { SystemContext } from '../../src/renderer/src/types/task'

describe('VESPER Communication Engine - Messaging & Email Synthesis', () => {
  const chatContext: SystemContext = {
    activeApp: 'Slack',
    windowTitle: '#engineering-leads - Acme Corp',
    detectedCategory: 'chat'
  }

  const emailContext: SystemContext = {
    activeApp: 'Thunderbird',
    windowTitle: 'Inbox - work@company.com',
    detectedCategory: 'mail'
  }

  describe('1. Context-Aware Chat Messaging (Slack / Teams / WhatsApp)', () => {
    it('drafts a professional reply saying "I will finish the work tomorrow"', async () => {
      const res = await CommunicationEngine.draft({
        userGoal: 'reply to this message saying I will finish the work tomorrow',
        context: chatContext,
        channel: 'chat_message',
        tone: 'professional'
      })

      expect(res.channel).toBe('chat_message')
      expect(res.body).toContain('finish the work tomorrow')
      expect(res.isDraftOnly).toBe(true)
      expect(res.requiresSendingConfirmation).toBe(false)
    })

    it('adapts tone to friendly when specified', async () => {
      const res = await CommunicationEngine.draft({
        userGoal: 'tell them that I will finish the work tomorrow',
        context: chatContext,
        channel: 'chat_message',
        tone: 'friendly'
      })

      expect(res.body).toMatch(/Hey!|Hi!/i)
      expect(res.body).toContain('finish the work tomorrow')
    })
  })

  describe('2. Intelligent Executive Email Composition', () => {
    it('drafts interview rescheduling email to recruiter with proper etiquette and place-holders', async () => {
      const res = await CommunicationEngine.draft({
        userGoal: 'Write an email to the recruiter asking to reschedule tomorrow\'s interview',
        context: emailContext,
        channel: 'email'
      })

      expect(res.channel).toBe('email')
      expect(res.subject).toContain('Reschedule Interview')
      expect(res.body).toContain('Dear [Recruiter / Hiring Team],')
      expect(res.body).toContain('reschedule our upcoming interview')
      expect(res.body).toContain('available at the following alternative times')
      expect(res.body).toContain('Sincerely,')
    })

    it('drafts formal proposal confirmation email', async () => {
      const res = await CommunicationEngine.draft({
        userGoal: 'Reply to the proposal email agreeing to that proposal and suggesting kickoff',
        context: emailContext,
        channel: 'email'
      })

      expect(res.subject).toContain('Proposal')
      expect(res.body).toContain('confirm our agreement with the proposal')
      expect(res.body).toContain('kickoff')
    })
  })

  describe('3. Strict Separation of Drafting and Sending', () => {
    it('always marks generated communications as draft-only without automatic dispatch', async () => {
      const res = await CommunicationEngine.draft({
        userGoal: 'Send a message saying we are running late',
        context: chatContext
      })

      expect(res.isDraftOnly).toBe(true)
      expect(res.explanation).toContain('Drafting is separate from sending')
    })
  })
})
