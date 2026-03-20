import { randomItem, randomInt } from '../utils/random'
import type { GeneratorOptions } from '../types'
import phoneData from '../data/phones.json'

export function generatePhone(options: GeneratorOptions = {}): string {
  const locale = options.locale || 'us'
  const formats = (phoneData.formats as Record<string, string[]>)[locale] || phoneData.formats.us
  const format = randomItem(formats)

  return format.replace(/#/g, () => String(randomInt(0, 9)))
}
