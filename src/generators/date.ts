import { randomInt } from '../utils/random'
import type { GeneratorOptions } from '../types'
import dateData from '../data/dates.json'

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function generateDate(options: GeneratorOptions = {}): string {
  const formatKey = options.format || 'iso'
  const format = (dateData.formats as Record<string, string>)[formatKey] || dateData.formats.iso

  const year = randomInt(2020, 2026)
  const month = randomInt(1, 12)
  const day = randomInt(1, 28) // safe for all months

  const pad = (n: number) => String(n).padStart(2, '0')

  // Use placeholder tokens to avoid replace chain conflicts
  // e.g. "MMM" replace could be partially matched by later "MM" replace
  let result = format
  result = result.replace('YYYY', String(year))
  result = result.replace('YY', String(year).slice(2))

  // Replace MMM before MM — use a placeholder to prevent MM matching inside month name
  if (result.includes('MMM')) {
    result = result.replace('MMM', MONTHS_SHORT[month - 1])
  } else {
    result = result.replace('MM', pad(month))
  }

  result = result.replace('DD', pad(day))

  return result
}
