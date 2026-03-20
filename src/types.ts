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

// UI -> Sandbox messages
export type UIMessage =
  | { type: 'fill-selection'; category: Category; options: GeneratorOptions }
  | { type: 'auto-fill'; options: GeneratorOptions }

// Sandbox -> UI messages
export type SandboxMessage =
  | { type: 'selection-changed'; textCount: number; imageCount: number }
  | { type: 'fill-complete'; filled: number; skipped: number }
  | { type: 'fill-error'; message: string }
