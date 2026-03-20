import type { AIOptions } from '../types'

const SYSTEM_PROMPT = `You are a UX copywriter for digital products. Generate concise, effective copy based on the user's request.
Return ONLY the generated text, no quotes, no explanation, no markdown.`

function buildPrompt(options: AIOptions, existingText?: string): string {
  const { copyType, tone, language, customPrompt, maxLength, brandVoice, variations } = options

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
  const brandHint = brandVoice ? `\n\nBrand voice guidelines: ${brandVoice}` : ''

  // A/B variations
  const varHint = (variations && variations > 1)
    ? `\n\nGenerate exactly ${variations} different variations, separated by "|||". Each variation should be a complete alternative.`
    : ''

  let prompt = ''

  switch (copyType) {
    case 'headline':
      prompt = `Write a ${toneDesc} headline for a website or app.${lengthHint}${langHint}`; break
    case 'tagline':
      prompt = `Write a ${toneDesc} tagline or slogan.${lengthHint}${langHint}`; break
    case 'cta':
      prompt = `Write a ${toneDesc} call-to-action button text. Keep it very short (2-5 words).${langHint}`; break
    case 'description':
      prompt = `Write a ${toneDesc} product or service description.${lengthHint}${langHint}`; break
    case 'bio':
      prompt = `Write a ${toneDesc} short bio or about text for a person or company.${lengthHint}${langHint}`; break
    case 'rewrite':
      prompt = `Rewrite the following text in a ${toneDesc} tone. Keep the same meaning:\n\n"${existingText}"${lengthHint}${langHint}`; break
    case 'shorten':
      prompt = `Shorten the following text while keeping the key message. Make it ${toneDesc}:\n\n"${existingText}"${lengthHint}${langHint}`; break
    case 'translate':
      prompt = `Translate the following text to ${language}. Maintain the original tone and meaning:\n\n"${existingText}"`; break
    case 'custom':
      prompt = `${customPrompt || 'Write some copy.'}${lengthHint}${langHint} Use a ${toneDesc} tone.`; break
    default:
      prompt = `Write ${toneDesc} copy.${lengthHint}${langHint}`
  }

  return prompt + brandHint + varHint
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
      max_tokens: 512,
      temperature: 0.8,
    }),
  })

  if (!response.ok) {
    if (response.status === 401) throw new Error('Invalid API key. Check your OpenAI key in Settings.')
    if (response.status === 429) throw new Error('Rate limit exceeded. Wait a moment and try again.')
    const errBody = await response.text()
    throw new Error(`OpenAI API error (${response.status}): ${errBody}`)
  }

  const data = await response.json()
  const choices = data.choices
  const text = (choices && choices[0] && choices[0].message && choices[0].message.content)
    ? choices[0].message.content.trim()
    : ''
  if (!text) throw new Error('No response from OpenAI')

  return text
}
