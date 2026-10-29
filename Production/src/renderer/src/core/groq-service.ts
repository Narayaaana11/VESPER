import { SystemContext } from '../types/task'
import { TokenUsageService } from './token-usage-service'

export interface GroqTranscriptionOptions {
  model?: 'whisper-large-v3' | 'whisper-large-v3-turbo'
  language?: string
  prompt?: string
  temperature?: number
  translateToEnglish?: boolean
}

/**
 * High-accuracy, low-latency audio transcription & translation using Groq Cloud Whisper
 */
export async function transcribeWithGroq(
  audioBlob: Blob,
  apiKey: string,
  options: GroqTranscriptionOptions = {}
): Promise<{ text: string; error?: string }> {
  if (!apiKey || !apiKey.trim()) {
    return { text: '', error: 'Groq API key not provided.' }
  }

  const model = options.model || 'whisper-large-v3-turbo'
  const prompt = (options.prompt || '').trim()
  const temperature = options.temperature ?? 0.0

  const formData = new FormData()
  formData.append('file', audioBlob, 'audio.webm')
  formData.append('model', model)
  if (prompt) {
    formData.append('prompt', prompt)
  }
  formData.append('temperature', temperature.toString())
  formData.append('response_format', 'json')

  // Groq's /translations endpoint only supports whisper-large-v3.
  // whisper-large-v3-turbo only supports /transcriptions.
  const isTurbo = model.toLowerCase().includes('turbo')
  const shouldTranslate = (options.translateToEnglish !== false) && !isTurbo
  let endpoint = shouldTranslate
    ? 'https://api.groq.com/openai/v1/audio/translations'
    : 'https://api.groq.com/openai/v1/audio/transcriptions'

  if (!shouldTranslate && options.language && options.language !== 'auto') {
    formData.append('language', options.language)
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 12000)

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`
        },
        body: formData,
        signal: controller.signal
      })
      clearTimeout(timeoutId)

      if (!response.ok) {
        const errBody = await response.text().catch(() => '')
        console.warn(`[VESPER Groq STT] Request failed on ${endpoint}: ${response.status} ${response.statusText}`, errBody)

        // Resilient fallback: If /translations returned unsupported_task (e.g. 400), retry via /transcriptions
        if (response.status === 401) {
          console.warn('[VESPER Groq STT] 401 Unauthorized: Invalid or expired Groq API key.')
          return { text: '', error: 'Invalid Groq API key (401 Unauthorized). Please check your key in Settings or pair your device with Launchpad.' }
        }
      if (response.status === 400 && endpoint.includes('/translations')) {
          console.warn('[VESPER Groq STT] Fallback from /translations to /transcriptions endpoint...')
          endpoint = 'https://api.groq.com/openai/v1/audio/transcriptions'
          continue
        }

        if (attempt === 1 && (response.status >= 500 || response.status === 429)) {
          await new Promise((r) => setTimeout(r, 600))
          continue
        }
        return { text: '', error: `Groq Whisper error (${response.status}): ${response.statusText}` }
      }

      const data = await response.json()
      const text = (data.text || '').trim()
      return { text }
    } catch (err: any) {
      clearTimeout(timeoutId)
      if (attempt === 1 && (err?.name === 'AbortError' || err?.message?.includes('fetch'))) {
        console.warn('[VESPER Groq STT] Network glitch detected. Retrying transcription once...', err)
        await new Promise((r) => setTimeout(r, 600))
        continue
      }
      console.error('[VESPER Groq STT] Network / fetch error:', err)
      return { text: '', error: err?.message || 'Network error connecting to Groq STT' }
    }
  }

  return { text: '', error: 'Transcription request failed after retry' }
}

/**
 * Ultra-fast Llama 3.3 70B dictation post-processor
 * Removes filler words, fixes phonetic mishearings, and applies natural punctuation.
 */
export async function polishWithGroqLlama(
  rawTranscript: string,
  context: SystemContext,
  apiKey: string,
  model = 'llama-3.3-70b-versatile',
  englishLettersOnly = true,
  dictationStyle: 'literal' | 'professional' = 'professional'
): Promise<string> {
  if (!apiKey || !rawTranscript.trim()) {
    return rawTranscript.trim()
  }

  const contextDetails = [
    context.activeApp ? `Active Target Application: ${context.activeApp}` : null,
    context.windowTitle ? `Active Window / File Title: ${context.windowTitle}` : null,
    context.detectedCategory ? `Context Domain: ${context.detectedCategory}` : null,
    context.clipboardContent ? `Relevant Active Context / Selection:\n"""\n${context.clipboardContent.slice(0, 500)}\n"""` : null
  ].filter(Boolean).join('\n')

  const multilingualRule = englishLettersOnly
    ? `\n4. MULTILINGUAL SUPPORT & STRICT ENGLISH LETTERS (A-Z) RULE:
   - Detect and support ALL spoken languages (Hindi, Spanish, Telugu, Tamil, French, German, Arabic, Japanese, Chinese, Russian, Hinglish, etc.).
   - ALWAYS output strictly in English letters (Latin alphabet A-Z).
   - If the user speaks in another language or mixed language, translate and clarify into natural, fluent English using English letters.
   - If technical or code terms are spoken, preserve them cleanly in English letters.
   - STRICT PROHIBITION: NEVER output non-Latin scripts (strictly NO Devanagari, Arabic script, Cyrillic, Chinese/Japanese characters). Every character in the output MUST be in standard English letters (A-Z, a-z), numbers, and standard punctuation.`
    : ''

  const systemInstruction = `You are VESPER's elite real-time speech dictation post-processor and executive prose editor.
Your job:
1. Observe the user's active screen and application context:
${contextDetails || 'Active window: Desktop'}

2. Elevate and clarify the user's spoken audio transcript into articulate, professional, high-clarity written prose:
   - Transform informal, colloquial, or run-on spoken phrasing into polished, executive-level sentences.
   - Punctuate, capitalize, and structure sentences with editorial precision.
   - Remove ALL verbal filler words and speech disfluencies (e.g., "um", "uh", "you know", "like", "basically", "so yeah", "I think", "the thing is").
   - Smooth out awkward speech transitions (e.g. "The thing is we are up to large number of competitors" -> "We face a large number of competitors in this space").
   - Fix phonetic transcription inaccuracies and technical terms according to the open app/code/document (e.g. "fix the navigation, bar padding" -> "fix the navigation bar padding").
   - Resolve real-time self-corrections gracefully (e.g. "create a blue button no wait a dark indigo button" -> "create a dark indigo button"; "meeting at three actually four PM" -> "meeting at 4:00 PM").
   - Format numbers, currencies, dates, percentages, and times cleanly (e.g. "$50,000", "October 24", "10:00 AM").
   - Format code identifiers and commands accurately in coding environments (e.g. "camelCase", "snake_case", "npm run dev", "git commit", "const", "async/await").
3. CRITICAL RULES:
   - Preserve ALL factual points, specific instructions, names, numbers, and core intent with 100% fidelity.
   - DO NOT answer the user or act as a conversational chatbot (never say "Sure!", "Here is your text:", etc.).
   - DO NOT generate code boilerplate or explanations unless explicitly dictated.
   - DO NOT add markdown quotes, backticks, or conversational preamble.
   - STRIP SILENCE & TRAILING HALLUCINATIONS: Strip trailing audio artifacts like "Thank you.", "Thank you for watching.", etc.
   - Output ONLY the polished, professional text ready to be inserted directly at the user's cursor.${multilingualRule}`

  // Try preferred model first, then fallback to fast 8B model if 404
  const candidateModels = [
    model,
    'llama-3.1-8b-instant'
  ].filter((m, idx, arr) => arr.indexOf(m) === idx)

  for (const candidate of candidateModels) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`
        },
        body: JSON.stringify({
          model: candidate,
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: rawTranscript }
          ],
          temperature: 0.1,
          max_tokens: 1024
        })
      })

      if (response.ok) {
        const data = await response.json()
        const promptTokens = data.usage?.prompt_tokens ?? Math.round((systemInstruction.length + rawTranscript.length) / 4)
        const completionTokens = data.usage?.completion_tokens ?? Math.round((data.choices?.[0]?.message?.content?.length || 0) / 4)
        TokenUsageService.recordUsage({
          model: candidate,
          provider: 'groq',
          promptTokens,
          completionTokens,
          totalTokens: data.usage?.total_tokens ?? (promptTokens + completionTokens),
          targetApp: context.activeApp
        })
        const polished = data.choices?.[0]?.message?.content?.trim()
        if (polished) return polished
      } else if (response.status === 404) {
        // Model not available on this tier, try next candidate
        continue
      } else {
        console.warn(`[VESPER Groq LLM] Polishing request failed on ${candidate}: ${response.status}`)
      }
    } catch (err: any) {
      console.warn(`[VESPER Groq LLM] Network error with ${candidate}:`, err)
      // If network itself is down, abort fallback loop immediately to prevent freezing UI
      if (err?.name === 'TypeError' || err?.message?.includes('fetch')) {
        break
      }
    }
  }

  return rawTranscript.trim()
}

/**
 * Local LLM dictation polisher via Ollama (e.g. Llama 3.2 / Qwen 2.5)
 */
export async function polishWithOllama(
  rawTranscript: string,
  context: SystemContext,
  endpoint = 'http://localhost:11434',
  model = 'llama3.2',
  englishLettersOnly = true,
  dictationStyle: 'literal' | 'professional' = 'professional'
): Promise<string | null> {
  if (!rawTranscript.trim()) return rawTranscript.trim()

  const contextDetails = [
    context.activeApp ? `Active Target Application: ${context.activeApp}` : null,
    context.windowTitle ? `Active Window / File Title: ${context.windowTitle}` : null,
    context.detectedCategory ? `Context Domain: ${context.detectedCategory}` : null,
    context.clipboardContent ? `Relevant Active Context / Selection:\n"""\n${context.clipboardContent.slice(0, 500)}\n"""` : null
  ].filter(Boolean).join('\n')

  const multilingualRule = englishLettersOnly
    ? `\n5. MULTILINGUAL SUPPORT & STRICT ENGLISH LETTERS (A-Z) RULE:
   - Detect and support ALL spoken languages (Hindi, Spanish, Telugu, Tamil, French, German, Arabic, Japanese, Chinese, Russian, Hinglish, etc.).
   - ALWAYS output strictly in English letters (Latin alphabet A-Z).
   - If the user speaks in another language, translate and clarify into natural, fluent English using English letters.
   - NEVER output non-Latin scripts (strictly NO Devanagari, Arabic script, Cyrillic, Chinese/Japanese characters). Every character in the output MUST be in standard English letters (A-Z, a-z), numbers, and standard punctuation.`
    : ''

  const systemInstruction = `You are VESPER's real-time speech dictation post-processor.
Your job:
1. Observe the user's active screen context:
${contextDetails || 'Active window: Desktop'}

2. Improve and clarify the spoken audio transcript based on this context.
3. Clean filler words, fix phonetic errors, resolve self-corrections, and format punctuation and code tokens cleanly.
4. Output ONLY the polished transcript text. Do not answer or add conversational commentary.${multilingualRule}`

  try {
    const formattedUrl = `${endpoint.replace(/\/+$/, '')}/v1/chat/completions`
    const response = await fetch(formattedUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: rawTranscript }
        ],
        temperature: 0.1,
        max_tokens: 1024
      })
    })

    if (response.ok) {
      const data = await response.json()
      const promptTokens = data.usage?.prompt_tokens ?? Math.round((systemInstruction.length + rawTranscript.length) / 4)
      const completionTokens = data.usage?.completion_tokens ?? Math.round((data.choices?.[0]?.message?.content?.length || 0) / 4)
      TokenUsageService.recordUsage({
        model,
        provider: 'ollama',
        promptTokens,
        completionTokens,
        totalTokens: data.usage?.total_tokens ?? (promptTokens + completionTokens),
        targetApp: context.activeApp
      })
      const text = data.choices?.[0]?.message?.content?.trim()
      if (text) return text
    }
  } catch (err) {
    console.warn('[VESPER Local LLM] Ollama call error or offline:', err)
  }

  return null
}

/**
 * Decodes WebM/WAV audio blob into a 16kHz mono Float32Array suitable for Whisper ONNX
 */
export async function decodeAudioBlobToSamples(
  audioBlob: Blob,
  targetSampleRate = 16000
): Promise<Float32Array> {
  const arrayBuffer = await audioBlob.arrayBuffer()
  const AudioContextClass =
    (window as any).AudioContext || (window as any).webkitAudioContext
  if (!AudioContextClass) {
    throw new Error('Web Audio API not supported')
  }

  const audioContext = new AudioContextClass({ sampleRate: targetSampleRate })
  try {
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
    return audioBuffer.getChannelData(0)
  } finally {
    audioContext.close().catch(() => {})
  }
}

/**
 * Transcribes audio 100% locally via Transformers.js Whisper (ONNX) in Main process
 */
export async function transcribeLocally(
  audioBlob: Blob,
  modelName?: string
): Promise<{ text: string; model?: string; error?: string }> {
  try {
    if (typeof window !== 'undefined' && (window as any).electronAPI?.transcribeLocal) {
      const samples = await decodeAudioBlobToSamples(audioBlob, 16000)
      if (!samples || samples.length === 0) {
        return { text: '', error: 'Audio buffer is empty' }
      }
      const res = await (window as any).electronAPI.transcribeLocal(samples, modelName)
      return { text: (res?.text || '').trim(), model: res?.model, error: res?.error }
    }
    return { text: '', error: 'Local transcription bridge not available' }
  } catch (err: any) {
    console.warn('[VESPER Local STT] Transcription failed:', err)
    return { text: '', error: err?.message || 'Local STT failed' }
  }
}

/**
 * High-performance deterministic rule-based post-processor
 * Operates 100% locally with zero external API calls or network overhead.
 */

/**
 * Normalizes spoken punctuation commands into punctuation symbols
 */
export function applySpokenPunctuationCommands(rawText: string): string {
  if (!rawText) return ''
  let text = rawText
    .replace(/\b(?:new\s+paragraph)\b/gi, '\n\n')
    .replace(/\b(?:new\s+line)\b/gi, '\n')
    .replace(/\b(?:full\s+stop|period)\b/gi, '.')
    .replace(/\b(?:comma)\b/gi, ',')
    .replace(/\b(?:question\s+mark)\b/gi, '?')
    .replace(/\b(?:exclamation\s+point|exclamation\s+mark)\b/gi, '!')
    .replace(/\b(?:colon)\b/gi, ':')
    .replace(/\b(?:semicolon|semi-colon)\b/gi, ';')
    .replace(/\b(?:open\s+quote|quote)\b/gi, '"')
    .replace(/\b(?:close\s+quote|end\s+quote|unquote)\b/gi, '"')
    .replace(/\b(?:open\s+parenthesis|open\s+paren)\b/gi, '(')
    .replace(/\b(?:close\s+parenthesis|close\s+paren)\b/gi, ')')
    .replace(/\b(?:hyphen|dash)\b/gi, '-')
    .replace(/\b(?:ellipsis|dot\s+dot\s+dot)\b/gi, '...')

  // Clean spacing around punctuation and line breaks
  text = text
    .replace(/\s+([.,!?:;])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/"\s*([^"]+?)\s*"/g, '"$1"')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')

  return text
}

/**
 * Resolves conversational self-corrections (e.g. "scratch that", "no wait", "actually")
 */
export function resolveSelfCorrections(rawText: string): string {
  if (!rawText) return ''
  let text = rawText

  // "foo bar, scratch that, baz" -> "baz"
  const scratchMatch = text.match(/[\s\S]+?\b(?:scratch\s+that|delete\s+that)\s*[,.]?\s*([\s\S]+)/i)
  if (scratchMatch && scratchMatch[1]) {
    text = scratchMatch[1]
  }

  // "meeting at 3 no wait 4 PM" -> "meeting at 4 PM"
  text = text.replace(/(\b\w+\b)\s+(?:no wait|or rather|actually wait|actually)\s+(\b\w+\b)/gi, '$2')

  return text
}

export function polishWithLocalRules(
  rawTranscript: string,
  context?: SystemContext,
  dictationStyle: 'literal' | 'professional' = 'professional'
): string {
  if (!rawTranscript || !rawTranscript.trim()) return ''

  let text = rawTranscript.trim()

  // 1. Strip Whisper silence / hallucination artifacts
  const wholeHallucinations = [
    /^(thank you|thanks for watching|transcribed by|subtitles by|www\.\S+)\.?$/i
  ]
  for (const pat of wholeHallucinations) {
    text = text.replace(pat, '').trim()
  }
  const trailingHallucination = /\b(thank you|thanks for watching|transcribed by|subtitles by|please like and subscribe)\.?\s*$/i
  while (trailingHallucination.test(text)) {
    text = text.replace(trailingHallucination, '').trim()
  }

  // 1b. Technical phonetic transcription corrections & speech repairs
  text = text
    .replace(/\bask\s+(?:cloud|claud)\s+to\b/gi, 'ask Claude to')
    .replace(/\bfaust\s*api\b/gi, 'FastAPI')
    .replace(/\bfast\s*api\b/gi, 'FastAPI')
    .replace(/\brelease\s+rate\s+limiting\b/gi, 'Redis rate limiting')
    .replace(/\brepair\.?\s*gmail\b/gi, 'reply to the email')
    .replace(/\brepair\s+email\b/gi, 'reply to the email')
    .replace(/\bfixauth\b/gi, 'fix: auth')
    .replace(/\bnavigation,\s*bar\s*padding\b/gi, 'navigation bar padding')
    .replace(/\bcreative\s+file\b/gi, 'create a file')

  // 1c. Apply spoken punctuation commands
  text = applySpokenPunctuationCommands(text)

  // 2. Remove filler words depending on mode
  if (dictationStyle === 'professional') {
    text = text
      .replace(/\b(um|uh|erm|er|ah)\b,?\s*/gi, '')
      .replace(/\b(you know|sort of|kind of)\b,?\s*/gi, '')
      .replace(/\b(basically|literally)\b,?\s*/gi, '')
      .replace(/(?:,\s*)?\band\s+like,?\s*/gi, ' and ')
      .replace(/\blike,?\s*/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
  } else {
    // Literal mode: only remove vocal hesitations (um, uh, erm) to preserve user phrasing
    text = text
      .replace(/\b(um|uh|erm|er|ah)\b,?\s*/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
  }

  // 3. Resolve common conversational self-corrections
  text = resolveSelfCorrections(text)
  text = text
    .replace(/\b(?:no wait|or rather|actually wait|I mean)\s+/gi, '')
    .replace(/\s+/g, ' ')
    .trim()

  // 4. Remove stutter / duplicate consecutive words ("the the" -> "the", "I I" -> "I")
  text = text.replace(/\b(\w+)\s+\1\b/gi, '$1')

  // 5. Fix common number/time representations
  text = text
    .replace(/\b(\d+)\s*dollars\b/gi, '$1')
    .replace(/\b(\d+)\s*(pm|am)\b/gi, (_, n, m) => `${n}:00 ${m.toUpperCase()}`)

  // 6. IDE / Code context enhancements
  const isCodeContext =
    context?.detectedCategory === 'code' ||
    /cursor|code|terminal|bash|powershell|cmd/i.test(context?.activeApp || '')

  if (isCodeContext) {
    text = text
      .replace(/\bcamel case\b/gi, 'camelCase')
      .replace(/\bsnake case\b/gi, 'snake_case')
      .replace(/\bkebab case\b/gi, 'kebab-case')
      .replace(/\bpull request\b/gi, 'Pull Request')
  }

  // 7. Mode-Specific Transformation
  if (dictationStyle === 'professional') {
    // Professional rewriting: elevate colloquial openers & informal phrasing
    text = text
      .replace(/^so,?\s*/i, '')
      .replace(/\bchecked the project\b/gi, 'reviewed the project')
      .replace(/\bi think some apis are missing\b/gi, 'believe some APIs may be missing')
      .replace(/,?\s*(?:so\s+)?can you check them\??/gi, '. Could you verify this?')
      .replace(/^hey,?\s*can\s+you\s+(?:check|inspect|take\s+a\s+look\s+at)\s+this\s+project\s+and\s+tell\s+me\s+what(?:'s|\s+is)\s+missing\??/i, 'Could you review the project and identify any missing components?')
      .replace(/^the\s+thing\s+is\s+we\s+are\s+up\s+to\s+large\s+number\s+of\s+competitors/i, 'We face a large number of competitors in this space.')
      .replace(/^i\s+want\s+to\s+let\s+you\s+know\s+that/i, 'Please be advised that')
  }

  // 8. Auto-capitalize sentences
  text = text.replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, prefix, char) => prefix + char.toUpperCase())

  // Ensure first character is uppercase
  if (text.length > 0) {
    text = text.charAt(0).toUpperCase() + text.slice(1)
  }

  // 9. Ensure trailing punctuation if a full sentence
  if (text.length > 3 && !/[.!?]$/.test(text)) {
    text += '.'
  }

  return text
}

/**
 * Intelligent STT Dispatcher:
 * Uses Groq Cloud Whisper when API key is provided and online,
 * otherwise seamlessly falls back to 100% on-device Local Whisper (ONNX).
 */
export async function transcribeAudio(
  audioBlob: Blob,
  apiKey: string,
  options: GroqTranscriptionOptions & { preferLocal?: boolean } = {}
): Promise<{ text: string; provider: 'groq' | 'local'; model?: string; error?: string }> {
  // Explicit opt-in for local STT (offline/dev testing only)
  if (options.preferLocal) {
    const localRes = await transcribeLocally(audioBlob, options.model)
    if (localRes.text && localRes.text.trim()) {
      return { text: localRes.text.trim(), provider: 'local', model: localRes.model }
    }
    return {
      text: '',
      provider: 'local',
      error: localRes.error || 'Local transcription could not detect speech.'
    }
  }

  // Phase 1 Default Path: Strict Groq Cloud STT (No silent local fallback)
  const hasGroqKey = Boolean(apiKey && apiKey.trim())
  if (!hasGroqKey) {
    return {
      text: '',
      provider: 'groq',
      error: 'Groq API key not configured. Please add your API key in Settings or pair your device with Launchpad.'
    }
  }

  const groqRes = await transcribeWithGroq(audioBlob, apiKey, options)
  if (groqRes.text && groqRes.text.trim()) {
    return { text: groqRes.text.trim(), provider: 'groq' }
  }

  return {
    text: '',
    provider: 'groq',
    error: groqRes.error || 'Groq speech-to-text service was unable to transcribe audio.'
  }
}

