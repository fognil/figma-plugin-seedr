import { randomItem, randomInt } from '../utils/random'
import type { GeneratorOptions } from '../types'
import phoneData from '../data/phones.json'

// Map name locales to phone locales
const LOCALE_MAP: Record<string, string> = {
  en: 'us',
  vi: 'vn',
  ja: 'jp',
}

export function generatePhone(options: GeneratorOptions = {}): string {
  const rawLocale = options.locale || 'us'
  const locale = LOCALE_MAP[rawLocale] || rawLocale
  const formats = (phoneData.formats as Record<string, string[]>)[locale] || phoneData.formats.us
  const format = randomItem(formats)

  return format.replace(/#/g, () => String(randomInt(0, 9)))
}
