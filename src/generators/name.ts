import { randomItem } from '../utils/random'
import type { GeneratorOptions } from '../types'

import viNames from '../data/names/vi.json'
import enNames from '../data/names/en.json'
import jaNames from '../data/names/ja.json'

const LOCALES: Record<string, typeof viNames> = {
  vi: viNames,
  en: enNames,
  ja: jaNames,
}

export function generateName(options: GeneratorOptions = {}): string {
  const locale = options.locale || 'en'
  const gender = options.gender || 'any'
  const data = LOCALES[locale] || LOCALES.en

  let firstName: string
  if (gender === 'male') {
    firstName = randomItem(data.male)
  } else if (gender === 'female') {
    firstName = randomItem(data.female)
  } else {
    const all = [...data.male, ...data.female]
    firstName = randomItem(all)
  }

  const lastName = randomItem(data.lastNames)

  // Vietnamese/Japanese: last name first
  if (locale === 'vi' || locale === 'ja') {
    return `${lastName} ${firstName}`
  }

  return `${firstName} ${lastName}`
}
