import type { AIOptions } from '../types'

const SYSTEM_PROMPT = `You are a UX copywriter for digital products. Generate concise, effective copy based on the user's request.
Return ONLY the generated text, no quotes, no explanation, no markdown.`

function buildPrompt(options: AIOptions, existingText?: string): string {
  const { copyType, tone, language, customPrompt, maxLength } = options

  const toneMap: Record<string, string> = {
    professional: 'professional and authoritative',
    casual: 'casual and conversational',
    playful: 'playful and fun',
    luxury: 'luxurious and premium',
    friendly: 'warm and friendly',
    urgent: 'urgent and action-driven',
  }

  const toneDesc = toneMap[tone] || tone
  const lengthHint = maxLength ? ` Keep it under ${maxLength} characters.` : ''
  const langHint = language !== 'en' ? ` Write in ${language}.` : ''

  switch (copyType) {
    case 'headline':
      return `Write a ${toneDesc} headline for a website or app.${lengthHint}${langHint}`
    case 'tagline':
      return `Write a ${toneDesc} tagline or slogan.${lengthHint}${langHint}`
    case 'cta':
      return `Write a ${toneDesc} call-to-action button text. Keep it very short (2-5 words).${langHint}`
    case 'description':
      return `Write a ${toneDesc} product or service description.${lengthHint}${langHint}`
    case 'bio':
      return `Write a ${toneDesc} short bio or about text for a person or company.${lengthHint}${langHint}`
    case 'rewrite':
      return `Rewrite the following text in a ${toneDesc} tone. Keep the same meaning:\n\n"${existingText}"${lengthHint}${langHint}`
    case 'shorten':
      return `Shorten the following text while keeping the key message. Make it ${toneDesc}:\n\n"${existingText}"${lengthHint}${langHint}`
    case 'custom':
      return `${customPrompt || 'Write some copy.'}${lengthHint}${langHint} Use a ${toneDesc} tone.`
    default:
      return `Write ${toneDesc} copy.${lengthHint}${langHint}`
  }
}

export async function generateAICopy(
  apiKey: string,
  options: AIOptions,
  existingText?: string,
): Promise<string> {
  const prompt = buildPrompt(options, existingText)

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      max_tokens: 256,
      temperature: 0.8,
    }),
  })

  if (!response.ok) {
    const errBody = await response.text()
    if (response.status === 401) {
      throw new Error('Invalid API key. Check your OpenAI key in Settings.')
    }
    if (response.status === 429) {
      throw new Error('Rate limit exceeded. Wait a moment and try again.')
    }
    throw new Error(`OpenAI API error (${response.status}): ${errBody}`)
  }

  const data = await response.json()
  const text = data.choices?.[0]?.message?.content?.trim()
  if (!text) {
    throw new Error('No response from OpenAI')
  }

  return text
}
