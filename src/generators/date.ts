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

  return format
    .replace('YYYY', String(year))
    .replace('YY', String(year).slice(2))
    .replace('MMM', MONTHS_SHORT[month - 1])
    .replace('MM', pad(month))
    .replace('DD', pad(day))
}
