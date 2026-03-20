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

export type AICopyType = 'headline' | 'tagline' | 'cta' | 'description' | 'bio' | 'rewrite' | 'shorten' | 'translate' | 'custom'
export type AITone = 'professional' | 'casual' | 'playful' | 'luxury' | 'friendly' | 'urgent'

export interface AIOptions {
  copyType: AICopyType
  tone: AITone
  language: string
  customPrompt?: string
  maxLength?: number
  brandVoice?: string
  variations?: number
}

// Preset: saved fill configuration
export interface Preset {
  id: string
  name: string
  // Map of layer name pattern -> category + options
  mappings: PresetMapping[]
}

export interface PresetMapping {
  pattern: string
  category: Category
  options: GeneratorOptions
}

// JSON import row
export interface JsonDataRow {
  [layerName: string]: string
}

// UI -> Sandbox messages
export type UIMessage =
  | { type: 'fill-selection'; category: Category; options: GeneratorOptions }
  | { type: 'auto-fill'; options: GeneratorOptions }
  | { type: 'ai-generate'; aiOptions: AIOptions }
  | { type: 'save-api-key'; key: string }
  | { type: 'load-api-key' }
  | { type: 'save-brand-voice'; voice: string }
  | { type: 'load-brand-voice' }
  | { type: 'save-preset'; preset: Preset }
  | { type: 'load-presets' }
  | { type: 'delete-preset'; id: string }
  | { type: 'apply-preset'; preset: Preset }
  | { type: 'import-json'; data: JsonDataRow[] }
  | { type: 'bulk-fill'; category: Category; options: GeneratorOptions }

// Sandbox -> UI messages
export type SandboxMessage =
  | { type: 'selection-changed'; textCount: number; imageCount: number; selectedText?: string }
  | { type: 'fill-complete'; filled: number; skipped: number }
  | { type: 'fill-error'; message: string }
  | { type: 'ai-loading'; loading: boolean }
  | { type: 'api-key-loaded'; key: string }
  | { type: 'presets-loaded'; presets: Preset[] }
  | { type: 'brand-voice-loaded'; voice: string }
