import { describe, it, expect } from 'vitest'
import {
  polishWithLocalRules,
  applySpokenPunctuationCommands,
  resolveSelfCorrections
} from '../../src/renderer/src/core/groq-service'
import { SystemContext } from '../../src/renderer/src/types/task'

describe('VESPER Dictation Modes & Speech Normalization', () => {
  const dummyContext: SystemContext = {
    activeApp: 'Slack',
    windowTitle: 'General - Team Workspace',
    detectedCategory: 'chat'
  }

  describe('1. Literal Dictation Mode', () => {
    it('preserves colloquial phrasing, informal contractions, and conversational words', () => {
      const raw = "I'm gonna be a bit late, wanna grab lunch later?"
      const result = polishWithLocalRules(raw, dummyContext, 'literal')

      expect(result).toContain('gonna')
      expect(result).toContain('wanna')
      expect(result).toContain('lunch')
    })

    it('does not replace slang or conversational shortcuts with stiff enterprise words', () => {
      const raw = "Hey dude, yeah that's cool, ping me when you're free"
      const result = polishWithLocalRules(raw, dummyContext, 'literal')

      expect(result).toContain('dude')
      expect(result).toContain('cool')
      expect(result).toContain('ping')
    })

    it('handles user real-world sample: preserves casual phrasing and colloquial words in literal mode', () => {
      const raw = 'So, I checked the project, and like, I think some APIs are missing, so can you check them?'
      const result = polishWithLocalRules(raw, dummyContext, 'literal')

      expect(result).toContain('checked the project')
      expect(result).toContain('like')
      expect(result).toContain('can you check them')
    })
  })

  describe('2. Professional Rewriting Mode', () => {
    it('handles user real-world sample: elevates casual phrasing to high-clarity professional communication', () => {
      const raw = 'So, I checked the project, and like, I think some APIs are missing, so can you check them?'
      const result = polishWithLocalRules(raw, dummyContext, 'professional')

      expect(result).not.toMatch(/^so,/i)
      expect(result).not.toContain('like')
      expect(result).toContain('reviewed the project')
      expect(result).toContain('believe some APIs may be missing')
      expect(result).toContain('Could you verify this?')
    })

    it('elevates grammar, clarity, and strips conversational filler words', () => {
      const raw = 'The development is basically, um, like ready for production tomorrow at 9 am.'
      const result = polishWithLocalRules(raw, dummyContext, 'professional')

      expect(result).not.toMatch(/\bbasically\b/i)
      expect(result).not.toMatch(/\bum\b/i)
      expect(result).not.toMatch(/\blike ready\b/i)
      expect(result).toContain('ready for production')
      expect(result).toContain('9:00 AM')
    })

    it('formats meeting times cleanly to professional 12-hour format with AM/PM', () => {
      const raw = 'Please schedule a meeting tomorrow at 10 am and sync with the team.'
      const result = polishWithLocalRules(raw, dummyContext, 'professional')

      expect(result).toContain('10:00 AM')
      expect(result).toContain('sync with the team')
    })
  })

  describe('3. Spoken Punctuation Commands', () => {
    it('replaces spoken punctuation words with standard punctuation marks', () => {
      const raw = 'Hello world comma this is an important message period Are you there question mark'
      const transformed = applySpokenPunctuationCommands(raw)

      expect(transformed).toContain('Hello world,')
      expect(transformed).toContain('message.')
      expect(transformed).toContain('Are you there?')
    })

    it('converts "new line" and "new paragraph" to actual line breaks', () => {
      const raw = 'Section one period new line Section two period new paragraph Section three'
      const transformed = applySpokenPunctuationCommands(raw)

      expect(transformed).toContain('Section one.\nSection two.')
      expect(transformed).toContain('Section two.\n\nSection three')
    })

    it('handles spoken quotes correctly', () => {
      const raw = 'He said quote we are deploying today unquote before leaving period'
      const transformed = applySpokenPunctuationCommands(raw)

      expect(transformed).toContain('"we are deploying today"')
      expect(transformed).toContain('leaving.')
    })
  })

  describe('4. Self-Correction Handling', () => {
    it('resolves "scratch that" by discarding the preceding phrase', () => {
      const raw = 'We should deploy on Friday scratch that we should deploy on Tuesday'
      const resolved = resolveSelfCorrections(raw)

      expect(resolved).not.toContain('Friday')
      expect(resolved).toContain('deploy on Tuesday')
    })

    it('resolves "actually wait" corrections seamlessly', () => {
      const raw = 'Send the invoice to Sarah actually wait send the invoice to Marcus'
      const resolved = resolveSelfCorrections(raw)

      expect(resolved).not.toContain('Sarah')
      expect(resolved).toContain('send the invoice to Marcus')
    })
  })

  describe('5. Technical Terms Preservation', () => {
    it('preserves specialized engineering and developer terminology without corruption', () => {
      const raw = 'Configure the FastAPI backend with PostgreSQL, Redis cache, and OAuth2 authentication over WebSocket.'
      const result = polishWithLocalRules(raw, dummyContext, 'professional')

      expect(result).toContain('FastAPI')
      expect(result).toContain('PostgreSQL')
      expect(result).toContain('Redis')
      expect(result).toContain('OAuth2')
      expect(result).toContain('WebSocket')
    })
  })
})
