export type Category = 'name' | 'email' | 'phone' | 'date' | 'price'

export interface GeneratorOptions {
  locale?: string
  gender?: 'male' | 'female' | 'any'
  format?: string
  currency?: string
}

// UI -> Sandbox messages
export type UIMessage =
  | { type: 'fill-selection'; category: Category; options: GeneratorOptions }
  | { type: 'auto-fill'; options: GeneratorOptions }

// Sandbox -> UI messages
export type SandboxMessage =
  | { type: 'selection-changed'; count: number }
  | { type: 'fill-complete'; filled: number; skipped: number }
  | { type: 'fill-error'; message: string }
