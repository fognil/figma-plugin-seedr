export type TextCategory = 'name' | 'email' | 'phone' | 'date' | 'price'
export type ImageCategory = 'avatar' | 'image'
export type Category = TextCategory | ImageCategory

export interface GeneratorOptions {
  locale?: string
  gender?: 'male' | 'female' | 'any'
  format?: string
  currency?: string
  avatarStyle?: string
  imageCategory?: string
}

export type AICopyType = 'headline' | 'tagline' | 'cta' | 'description' | 'bio' | 'rewrite' | 'shorten' | 'custom'
export type AITone = 'professional' | 'casual' | 'playful' | 'luxury' | 'friendly' | 'urgent'

export interface AIOptions {
  copyType: AICopyType
  tone: AITone
  language: string
  customPrompt?: string
  maxLength?: number
}

// UI -> Sandbox messages
export type UIMessage =
  | { type: 'fill-selection'; category: Category; options: GeneratorOptions }
  | { type: 'auto-fill'; options: GeneratorOptions }
  | { type: 'ai-generate'; aiOptions: AIOptions }
  | { type: 'save-api-key'; key: string }
  | { type: 'load-api-key' }

// Sandbox -> UI messages
export type SandboxMessage =
  | { type: 'selection-changed'; textCount: number; imageCount: number; selectedText?: string }
  | { type: 'fill-complete'; filled: number; skipped: number }
  | { type: 'fill-error'; message: string }
  | { type: 'ai-loading'; loading: boolean }
  | { type: 'api-key-loaded'; key: string }
